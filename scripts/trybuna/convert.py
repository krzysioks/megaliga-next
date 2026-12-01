# /// script
# requires-python = ">=3.9"
# dependencies = ["sqlglot==30.36.0"]
# ///

import argparse
import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unicodedata

from sqlglot import exp, parse


SOURCE_COLUMNS = {
    "wp_users": "ID user_login user_email",
    "megaliga_season": "id_season season_name current number_of_groups show_group_name",
    "megaliga_ligue_groups": "ligue_groups_id name",
    "megaliga_user_data": (
        "ID team_names_id ligue_groups_id logo_url reached_playoff is_draw_round1_draft_order"
    ),
    "megaliga_team_names": "team_names_id name",
    "megaliga_champion": "id_champion team_name logo_url",
    "megaliga_grandprix_champion": "id_champion user_name",
    "megaliga_history": "id_season team_name",
    "megaliga_history_champion": "id_history_champion team_name logo_url season_name",
    "megaliga_grandprix_champion_history": "id_history_champion user_name season_name",
    "megaliga_schedule": (
        "id_schedule round_number id_user_team1 id_user_team2 team1_score team2_score id_ligue_group"
    ),
    "megaliga_schedule_playoff": (
        "id_schedule round_number id_user_team1 id_user_team2 team1_score team2_score "
        "team1_seed team2_seed stage"
    ),
    "megaliga_draft_data": (
        "id_draft draft_window_open playoff_draft_window_open draft_current_round_dolce "
        "draft_current_round_gabbana playoff_draft_current_round "
        "draft_round1_order_lottery_open group_lottery_open"
    ),
    "megaliga_season_draft_order_dolce": "id_season_draft_order draft_order ID team_names_id",
    "megaliga_season_draft_order_gabbana": "id_season_draft_order draft_order ID team_names_id",
    "megaliga_playoff_draft_order": "id_playoff_draft_order draft_order ID team_names_id",
}


def read_export(dump):
    tables = {name: [] for name in SOURCE_COLUMNS}
    for statement in parse(dump.read_text(encoding="utf-8"), read="mysql"):
        if not isinstance(statement, exp.Insert):
            continue
        table = statement.this.this.name
        if table not in tables:
            continue
        columns = [column.name for column in statement.this.expressions]
        required = SOURCE_COLUMNS[table].split()
        missing = set(required) - set(columns)
        if missing:
            raise ValueError(f"{table} is missing columns: {', '.join(sorted(missing))}")
        indexes = {key: columns.index(key) for key in required}
        for row in statement.expression.expressions:
            tables[table].append({
                key: row.expressions[index].to_py()
                for key, index in indexes.items()
            })
    if any(not rows for rows in tables.values()):
        missing = [table for table, rows in tables.items() if not rows]
        raise ValueError(f"Export has no rows for: {', '.join(missing)}")
    return tables


def find_one(rows, predicate, reference):
    matches = [row for row in rows if predicate(row)]
    if len(matches) != 1:
        raise ValueError(f"{reference}: expected one match, found {len(matches)}")
    return matches[0]


def name_key(name):
    return unicodedata.normalize("NFC", name).casefold()


def flag(value):
    if value not in (0, 1):
        raise ValueError(f"Expected a legacy boolean (0 or 1), got {value}")
    return value == 1


def build_baseline(tables, aliases):
    seasons = [{
        "sourceId": str(row["id_season"]),
        "name": row["season_name"],
        "isCurrentSeason": flag(row["current"]),
        "numberOfGroups": row["number_of_groups"],
        "showGroupNames": flag(row["show_group_name"]),
    } for row in tables["megaliga_season"]]
    groups = [{
        "sourceId": str(row["ligue_groups_id"]),
        "groupName": row["name"],
    } for row in tables["megaliga_ligue_groups"]]

    teams = []
    for row in tables["megaliga_user_data"]:
        user_id = row["ID"]
        account = find_one(tables["wp_users"], lambda user: user["ID"] == user_id,
                           f"megaliga_user_data.ID {user_id} → User")
        team_id = row["team_names_id"]
        team = find_one(tables["megaliga_team_names"],
                        lambda item: item["team_names_id"] == team_id,
                        f"megaliga_user_data.team_names_id {team_id} → User.teamName")
        teams.append({
            "sourceId": str(user_id),
            "username": account["user_login"],
            "coachName": account["user_login"],
            "email": account["user_email"],
            "teamName": team["name"],
            "logoUrl": row["logo_url"],
            "groupName": str(row["ligue_groups_id"]),
            "reachedPlayoff": flag(row["reached_playoff"]),
            "isFirstRoundDraftOrderDraw": flag(row["is_draw_round1_draft_order"]),
        })

    def schedule(table, playoff):
        for row in tables[table]:
            item = {
                "sourceId": str(row["id_schedule"]),
                "roundNumber": row["round_number"],
                "userOneId": str(row["id_user_team1"]),
                "userTwoId": str(row["id_user_team2"]),
            }
            for field, column in (("userOneScore", "team1_score"), ("userTwoScore", "team2_score")):
                if row[column] is not None:
                    item[field] = row[column]
            if playoff:
                item.update(userOneSeed=row["team1_seed"], userTwoSeed=row["team2_seed"],
                            stage=row["stage"])
            else:
                item["ligueGroupsId"] = str(row["id_ligue_group"])
            yield item

    def champion(table, grand_prix):
        row = find_one(tables[table], lambda _: True, table)
        if grand_prix:
            team = find_one(teams, lambda item: item["username"] == row["user_name"],
                            f"{table}.user_name → ChampionGrandPrix.userId")
        else:
            team = find_one(teams, lambda item: item["teamName"] == row["team_name"],
                            f"{table}.team_name → Champion.userId")
            if aliases.get(team["logoUrl"]) != aliases.get(row["logo_url"]) or row["logo_url"] not in aliases:
                raise ValueError(f"{table}.logo_url disagrees with the current team logo")
        return {"sourceId": str(row["id_champion"]), "userId": team["sourceId"]}

    history_season_ids = {str(row["id_season"]) for row in tables["megaliga_history"]}
    history_teams = {}
    history_champions = []
    for competition, table in (
        ("megaliga", "megaliga_history_champion"),
        ("grandPrix", "megaliga_grandprix_champion_history"),
    ):
        for row in tables[table]:
            year = row["season_name"]
            context = f"{table} row {row['id_history_champion']} ({year})"
            season = find_one(seasons, lambda item: item["name"] == year, context)
            season_id = season["sourceId"]
            if competition == "megaliga":
                name, logo = row["team_name"], row["logo_url"]
                team = find_one(
                    teams,
                    lambda item: name_key(item["teamName"]) == name_key(name)
                    and logo in aliases and aliases.get(item["logoUrl"]) == aliases[logo],
                    f"{context}.team_name/logo_url → HistoryTeam.coachName",
                )
            else:
                team = find_one(
                    teams,
                    lambda item: item["sourceId"] == "20"
                    and item["username"] == row["user_name"] and year == "2024",
                    f"{context}.user_name → approved 2024 coach (WordPress ID 20)",
                )
                names = {
                    item["team_name"] for item in tables["megaliga_history"]
                    if str(item["id_season"]) == season_id
                    and name_key(item["team_name"]) == name_key(team["teamName"])
                }
                name = find_one(names, lambda _: True, f"{context} → archived team name")
                logo = team["logoUrl"]
            snapshot_id = f"{season_id}:{team['sourceId']}"
            snapshot = {
                "sourceId": snapshot_id, "historyId": season_id, "name": name,
                "coachName": team["coachName"], "logoUrl": logo,
            }
            previous = history_teams.setdefault(snapshot_id, snapshot)
            if previous != snapshot:
                raise ValueError(f"{context}: conflicting snapshots for HistoryTeam {snapshot_id}")
            history_season_ids.add(season_id)
            history_champions.append({
                "sourceId": str(row["id_history_champion"]),
                "competition": competition,
                "season": season_id,
                "teamId": snapshot_id,
            })

    draft = find_one(tables["megaliga_draft_data"], lambda _: True, "megaliga_draft_data")
    draft_order = []
    team_names = {row["ID"]: row["team_names_id"] for row in tables["megaliga_user_data"]}
    for group, table, id_column in (
        ("dolce", "megaliga_season_draft_order_dolce", "id_season_draft_order"),
        ("gabbana", "megaliga_season_draft_order_gabbana", "id_season_draft_order"),
        ("playoff", "megaliga_playoff_draft_order", "id_playoff_draft_order"),
    ):
        for row in tables[table]:
            if team_names.get(row["ID"]) != row["team_names_id"]:
                raise ValueError(f"{table} row {row[id_column]} → draft user/team mismatch")
            draft_order.append({
                "sourceId": str(row[id_column]), "group": group,
                "userId": str(row["ID"]), "draftOrder": row["draft_order"],
            })

    return {
        "version": 1,
        "seasons": seasons,
        "groups": groups,
        "teams": teams,
        "matches": list(schedule("megaliga_schedule", False)),
        "playoffMatches": list(schedule("megaliga_schedule_playoff", True)),
        "champion": champion("megaliga_champion", False),
        "grandPrixChampion": champion("megaliga_grandprix_champion", True),
        "historySeasons": sorted(history_season_ids, key=int),
        "historyTeams": list(history_teams.values()),
        "historyChampions": history_champions,
        "draft": {
            "sourceId": str(draft["id_draft"]),
            "draftWindowOpen": flag(draft["draft_window_open"]),
            "playoffDraftWindowOpen": flag(draft["playoff_draft_window_open"]),
            "draftCurrentRoundDolce": draft["draft_current_round_dolce"],
            "draftCurrentRoundGabbana": draft["draft_current_round_gabbana"],
            "playoffDraftCurrentRound": draft["playoff_draft_current_round"],
            "draftRound1OrderLotteryOpen": flag(draft["draft_round1_order_lottery_open"]),
            "groupLotteryOpen": flag(draft["group_lottery_open"]),
        },
        "draftOrder": draft_order,
    }


def save_json(filename, value):
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8",
                                     dir=filename.parent, delete=False) as handle:
        json.dump(value, handle, ensure_ascii=False, indent=2)
        handle.write("\n")
    Path(handle.name).replace(filename)


def prepare_logos(manifest, entries, output):
    logo_dir = output / "logos"
    logo_dir.mkdir(exist_ok=True)
    target = output / "logos.json"
    previous = {entry["sha256"]: entry.get("url") for entry in json.loads(
        target.read_text(encoding="utf-8")
    )} if target.exists() else {}
    logos = []
    for entry in entries:
        source = manifest.parent / entry["localFile"]
        if not source.is_file():
            raise ValueError(f"Missing logo file: {entry['localFile']}")
        source_digest = hashlib.sha256(source.read_bytes()).hexdigest()
        if source_digest != entry["sourceSha256"]:
            raise ValueError(f"Source checksum mismatch: {entry['localFile']}")
        with tempfile.TemporaryDirectory() as temporary:
            webp = Path(temporary) / "logo.webp"
            subprocess.run(["cwebp", "-quiet", "-q", "85", str(source), "-o", str(webp)],
                           check=True)
            data = webp.read_bytes()
        digest = hashlib.sha256(data).hexdigest()
        filename = f"logos/{digest}.webp"
        (output / filename).write_bytes(data)
        logo = {
            "legacyUrls": entry["legacyUrls"], "sourceFile": entry["localFile"],
            "sourceSha256": source_digest, "file": filename, "sha256": digest,
        }
        if previous.get(digest):
            logo["url"] = previous[digest]
        logos.append(logo)
    return logos


def main():
    parser = argparse.ArgumentParser(description="Convert the Trybuna MySQL export without executing it.")
    parser.add_argument("--dump", type=Path, required=True)
    parser.add_argument("--source-logos", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    entries = json.loads(args.source_logos.read_text(encoding="utf-8"))
    aliases = {
        url: entry["sourceSha256"] for entry in entries for url in entry["legacyUrls"]
    }
    baseline = build_baseline(read_export(args.dump), aliases)
    args.output.mkdir(mode=0o700, parents=True, exist_ok=True)
    logos = prepare_logos(args.source_logos, entries, args.output)
    save_json(args.output / "baseline.json", baseline)
    save_json(args.output / "logos.json", logos)
    print(f"Saved {len(baseline['teams'])} teams, "
          f"{len(baseline['matches']) + len(baseline['playoffMatches'])} schedules, "
          f"and {len(logos)} logos in {args.output}")


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.CalledProcessError) as error:
        print(f"Conversion failed: {error}", file=sys.stderr)
        sys.exit(1)
