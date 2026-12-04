const MATCH_TEAM_LOGO = {
    logo: 'size-6 rounded-md sm:size-9',
    sizes: '(min-width: 640px) 36px, 24px'
};

export const CHAMPION_IMAGE = {
    sizeClassName: 'size-10 sm:size-12 lg:size-24',
    sizes: '(min-width: 1024px) 96px, (min-width: 640px) 48px, 40px'
};

export const TEAM_IDENTITY_LAYOUTS = {
    home: {
        ...MATCH_TEAM_LOGO,
        container: 'min-h-8 rounded-md bg-panel-surface'
    },
    away: {
        ...MATCH_TEAM_LOGO,
        container:
            'min-h-8 flex-row-reverse rounded-md bg-panel-surface text-right'
    },
    champion: {
        container: 'justify-center lg:flex-col',
        logo: `${CHAMPION_IMAGE.sizeClassName} rounded-full`,
        sizes: CHAMPION_IMAGE.sizes
    },
    history: {
        container: 'flex-col',
        logo: 'size-12 rounded-full lg:size-16',
        sizes: '(min-width: 1024px) 64px, 48px'
    }
};
