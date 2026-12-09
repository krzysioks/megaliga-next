import type { RulesCmsContentReturnType } from '@/services/zasady/zasady.types';

import { E2E_TEAM_LOGO } from '@/test-config/e2e.constants';

export const ZASADY_E2E_MEDIA = {
    audio: '/e2e-zasady/instrukcja.wav',
    video: '/e2e-zasady/przyklad.mp4',
    captions: '/e2e-zasady/napisy.vtt',
    download: '/e2e-zasady/regulamin.txt'
};

const image = {
    file: { url: E2E_TEAM_LOGO },
    alt: 'Logo Megaligi',
    width: 230,
    height: 186,
    alignment: 'center'
};

export const ZASADY_E2E_CONTENT = {
    blocks: [
        {
            type: 'header',
            data: {
                text: '<span style="color:#2268bf;background-color:#fff"><u>Zasady próbne</u></span>',
                level: 2,
                anchor: 'zasady-probne'
            }
        },
        {
            type: 'table',
            data: {
                caption: 'Natywna tabela Editor.js',
                content: [
                    ['Nazwa', 'Wynik'],
                    ['Witaj', '2']
                ],
                withHeadings: true
            }
        },
        {
            type: 'paragraph',
            data: {
                text: '<strong>Zażółć</strong> <em>gęślą</em> <mark style="background-color:#ffdd00;position:fixed">jaźń</mark><br>H<sub>2</sub>O, a<sup>2</sup>, <del>stare</del> i <code>kod</code>. <a href="#zasady-probne">Wróć do zasad</a><script>window.unexpectedCmsScript = true</script>',
                alignment: 'center',
                fontSize: '1.125rem'
            }
        },
        {
            type: 'list',
            data: {
                style: 'ordered',
                meta: { start: 3, counterType: 'upper-roman' },
                items: [
                    {
                        content: 'Reguła główna',
                        meta: {},
                        items: [
                            {
                                content: '<strong>Reguła podrzędna</strong>',
                                meta: {},
                                items: []
                            }
                        ]
                    }
                ]
            }
        },
        {
            type: 'list',
            data: { style: 'unordered', items: ['Przykład listy'] }
        },
        {
            type: 'table',
            data: {
                caption: 'Punktacja przykładowa',
                head: [
                    [
                        'Drużyna',
                        'Mecze',
                        'Zwycięstwa',
                        'Remisy',
                        'Porażki',
                        'Punkty',
                        'Bonusy',
                        'Kary',
                        'Walkowery',
                        'Pozycja'
                    ]
                ],
                body: [
                    [
                        'Żółwie',
                        '4',
                        '2',
                        '1',
                        '1',
                        '<strong>5</strong>',
                        '1',
                        '0',
                        '0',
                        '2'
                    ]
                ],
                foot: [['Łącznie', '4', '2', '1', '1', '5', '1', '0', '0', '']],
                columnAlignments: [
                    'left',
                    'right',
                    'right',
                    'right',
                    'right',
                    'right'
                ]
            }
        },
        {
            type: 'quote',
            data: {
                text: 'Fair play przede wszystkim.',
                caption: 'Organizator'
            }
        },
        {
            type: 'pullquote',
            data: {
                text: 'Każdy mecz ma znaczenie.',
                caption: 'Zarząd Megaligi'
            }
        },
        { type: 'code', data: { code: '<skład>\n  trener\n</skład>' } },
        { type: 'preformatted', data: { text: 'Pierwszy wers\n  Drugi wers' } },
        {
            type: 'details',
            data: {
                summary: 'Pokaż przykład meczu',
                blocks: [
                    {
                        type: 'paragraph',
                        data: { text: 'Przykładowy wynik 50:40.' }
                    }
                ]
            }
        },
        {
            type: 'details',
            data: {
                summary: 'Otwarty przykład',
                open: true,
                blocks: [
                    {
                        type: 'paragraph',
                        data: { text: 'Treść otwarta domyślnie.' }
                    }
                ]
            }
        },
        {
            type: 'image',
            data: { ...image, alignment: 'right', caption: 'Znak rozgrywek' }
        },
        {
            type: 'image',
            data: {
                ...image,
                alt: 'Rozciągnięty znak Megaligi',
                stretched: true
            }
        },
        {
            type: 'image',
            data: {
                file: { url: 'https://example.test/remote.png' },
                alt: 'Zdalny obraz'
            }
        },
        {
            type: 'gallery',
            data: {
                caption: 'Galeria rozgrywek',
                images: [image, { ...image, alt: 'Drugi znak Megaligi' }]
            }
        },
        {
            type: 'audio',
            data: {
                file: { url: ZASADY_E2E_MEDIA.audio },
                title: 'Instrukcja audio'
            }
        },
        {
            type: 'video',
            data: {
                file: { url: ZASADY_E2E_MEDIA.video },
                title: 'Przykładowy film',
                width: 640,
                height: 360,
                poster: image.file.url,
                tracks: [
                    {
                        src: ZASADY_E2E_MEDIA.captions,
                        label: 'Polski',
                        srclang: 'pl',
                        kind: 'captions'
                    }
                ]
            }
        },
        {
            type: 'embed',
            data: {
                source: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
                embed: 'https://www.youtube-nocookie.com/embed/M7lc1UVf-VE',
                title: 'Materiał źródłowy',
                width: 640,
                height: 360
            }
        },
        {
            type: 'embed',
            data: {
                source: 'https://vimeo.com/76979871',
                embed: 'https://player.vimeo.com/video/76979871',
                title: 'Materiał Vimeo'
            }
        },
        {
            type: 'embed',
            data: {
                source: 'https://example.test/zasady',
                title: 'Tylko źródło'
            }
        },
        {
            type: 'embed',
            data: {
                source: 'https://example.test/zasady',
                embed: 'https://www.youtube.com.example.test/embed/M7lc1UVf-VE',
                title: 'Nieobsługiwany odtwarzacz'
            }
        },
        {
            type: 'attaches',
            data: {
                title: 'Pobierz regulamin',
                file: {
                    url: ZASADY_E2E_MEDIA.download,
                    name: 'regulamin.txt',
                    size: 128,
                    extension: 'txt'
                }
            }
        },
        {
            type: 'button',
            data: {
                text: 'Przejdź do początku zasad',
                url: '#zasady-probne',
                alignment: 'center'
            }
        },
        {
            type: 'button',
            data: { text: 'Przejdź do Trybuny', url: '/trybuna' }
        },
        {
            type: 'group',
            data: {
                gap: '0.5rem',
                padding: '1rem',
                backgroundColor: '#222',
                blocks: [
                    {
                        type: 'row',
                        data: {
                            width: 85,
                            alignment: 'right',
                            blocks: [
                                {
                                    type: 'paragraph',
                                    data: { text: 'Wiersz w grupie' }
                                },
                                {
                                    type: 'paragraph',
                                    data: { text: 'Drugi element wiersza' }
                                }
                            ]
                        }
                    },
                    {
                        type: 'stack',
                        data: {
                            blocks: [
                                {
                                    type: 'paragraph',
                                    data: { text: 'Stos w grupie' }
                                },
                                {
                                    type: 'paragraph',
                                    data: { text: 'Drugi element stosu' }
                                }
                            ]
                        }
                    },
                    {
                        type: 'columns',
                        data: {
                            columns: [
                                {
                                    width: 40,
                                    blocks: [
                                        {
                                            type: 'paragraph',
                                            data: { text: 'Pierwsza kolumna' }
                                        }
                                    ]
                                },
                                {
                                    width: 60,
                                    blocks: [
                                        {
                                            type: 'paragraph',
                                            data: { text: 'Druga kolumna' }
                                        }
                                    ]
                                }
                            ]
                        }
                    }
                ]
            }
        },
        {
            type: 'mediaWithText',
            data: {
                media: {
                    type: 'image',
                    data: { ...image, alt: 'Logo Megaligi obok tekstu' }
                },
                mediaPosition: 'right',
                mediaWidth: 40,
                blocks: [
                    { type: 'paragraph', data: { text: 'Tekst obok obrazu' } }
                ]
            }
        },
        {
            type: 'mediaWithText',
            data: {
                media: {
                    type: 'audio',
                    data: {
                        file: { url: ZASADY_E2E_MEDIA.audio },
                        title: 'Dźwięk obok tekstu'
                    }
                },
                blocks: [
                    { type: 'paragraph', data: { text: 'Tekst obok dźwięku' } }
                ]
            }
        },
        {
            type: 'mediaWithText',
            data: {
                media: {
                    type: 'video',
                    data: {
                        file: { url: ZASADY_E2E_MEDIA.video },
                        title: 'Film obok tekstu'
                    }
                },
                blocks: [
                    { type: 'paragraph', data: { text: 'Tekst obok filmu' } }
                ]
            }
        },
        {
            type: 'cover',
            data: {
                file: image.file,
                overlayColor: '#225566',
                overlayOpacity: 0.6,
                minHeight: '12rem',
                blocks: [
                    { type: 'paragraph', data: { text: 'Tekst na okładce' } }
                ]
            }
        },
        { type: 'delimiter', data: {} },
        { type: 'spacer', data: { height: '1rem' } },
        { type: 'unknown', data: { text: 'Niewspierany blok' } },
        { type: 'paragraph', data: { text: 10 } },
        {
            type: 'paragraph',
            data: {
                text: 'Ostatnia reguła. <a href="https://example.test/zasady/bardzodlugilinkbezspacjidosprawdzeniazawijaniatekstunamalymekranie">https://example.test/zasady/bardzodlugilinkbezspacjidosprawdzeniazawijaniatekstunamalymekranie</a>'
            }
        }
    ]
} satisfies NonNullable<RulesCmsContentReturnType>;
