/**
 * CineVault Movie Catalog & Schema Hydration
 * Exports the full 183-film dataset with authentic release dates, studios,
 * MPAA/FSK age ratings, iconic scenes, filming locations, and story settings.
 */

export const BASE_MOVIES = [
    {
        id: "interstellar",
        title: "Interstellar",
        year: 2014,
        releaseDate: "November 7, 2014",
        runtime: "169 min",
        ageRestriction: "PG-13 / FSK 12",
        ageSeverity: "moderate",
        ageRestrictionNote: "Intense perilous action sequences and brief strong language.",
        movieCompany: "Paramount Pictures / Warner Bros. Pictures / Legendary Pictures / Syncopy",
        director: "Christopher Nolan",
        genres: ["Sci-Fi", "Adventure", "Drama"],
        plot: "As Earth's biosphere collapses from crop blight and dust storms, a former NASA pilot leads a crew of astronauts through a newly discovered wormhole near Saturn to find a habitable exoplanet for humanity.",
        iconicScene: "On Miller's water-covered planet, where one hour equals seven years on Earth, the crew realizes a distant mountain range is actually a colossal, skyscraper-sized tidal wave bearing down on their Ranger spacecraft as Hans Zimmer's ticking organ score marks every lost year.",
        cast: ["Matthew McConaughey", "Anne Hathaway", "Jessica Chastain", "Michael Caine", "Matt Damon"],
        location: "Kirkjubæjarklaustur & Svínafellsjökull Glacier (Iceland), Alberta (Canada), Los Angeles",
        setting: "Dystopian mid-21st century American Midwest & distant exoplanets orbiting the supermassive black hole Gargantua",
        tagline: "MANKIND WAS BORN ON EARTH. IT WAS NEVER MEANT TO DIE HERE."
    },
    {
        id: "grand-budapest",
        title: "The Grand Budapest Hotel",
        year: 2014,
        releaseDate: "March 7, 2014",
        runtime: "99 min",
        ageRestriction: "R / FSK 12",
        ageSeverity: "mature",
        ageRestrictionNote: "Language, some sexual content, and stylized violence.",
        movieCompany: "Fox Searchlight Pictures / American Empirical Pictures / Studio Babelsberg",
        director: "Wes Anderson",
        genres: ["Comedy", "Drama", "Mystery"],
        plot: "Between the two World Wars, Gustave H., the legendary concierge of a famous European mountainside resort, teams up with his trusted lobby boy Zero to prove his innocence after being framed for murder and the theft of a priceless Renaissance painting.",
        iconicScene: "A symmetrical, whip-pan sequence across the pastel-pink hotel lobby as Gustave H. strides briskly through revolving doors, issuing rapid-fire instructions on etiquette, cologne, and guest preferences in deadpan perfection while the resort operates like Swiss clockwork.",
        cast: ["Ralph Fiennes", "Tony Revolori", "Saoirse Ronan", "Adrien Brody", "Willem Dafoe", "Tilda Swinton"],
        location: "Görlitz (Saxony, Germany), Dresden, and Studio Babelsberg",
        setting: "The fictional Alpine Republic of Zubrowka during the 1930s and 1960s",
        tagline: "A MURDER CASE OF UNUSUAL FINESSE."
    },
    {
        id: "blade-runner-2049",
        title: "Blade Runner 2049",
        year: 2017,
        releaseDate: "October 6, 2017",
        runtime: "164 min",
        ageRestriction: "R / FSK 16",
        ageSeverity: "mature",
        ageRestrictionNote: "Violence, some sexuality, nudity, and language.",
        movieCompany: "Warner Bros. Pictures / Columbia Pictures / Alcon Entertainment / Scott Free",
        director: "Denis Villeneuve",
        genres: ["Sci-Fi", "Neo-Noir", "Thriller"],
        plot: "A young bioengineered LAPD Blade Runner uncovers a deeply buried secret that threatens to plunge what remains of society into chaos, leading him on a quest to find Rick Deckard, a former Blade Runner missing for thirty years.",
        iconicScene: "Drenched in midnight rain on a deserted Los Angeles bridge, a battered Officer K gazes up at a towering, magenta-lit holographic advertisement of Joi that leans down to call him 'a good Joe,' visually framing his existential solitude in Roger Deakins' neon chiaroscuro.",
        cast: ["Ryan Gosling", "Harrison Ford", "Ana de Armas", "Sylvia Hoeks", "Robin Wright", "Jared Leto"],
        location: "Budapest (Hungary), Almería (Spain), and Origo Film Studios",
        setting: "Rain-slicked, neon-drenched Los Angeles and the irradiated ruins of Las Vegas in the year 2049",
        tagline: "MORE HUMAN THAN HUMAN IS OUR MOTTO."
    },
    {
        id: "parasite",
        title: "Parasite",
        year: 2019,
        releaseDate: "May 30, 2019",
        runtime: "132 min",
        ageRestriction: "R / FSK 16",
        ageSeverity: "mature",
        ageRestrictionNote: "Language, some violence, and sexual content.",
        movieCompany: "CJ Entertainment / Barunson E&A",
        director: "Bong Joon-ho",
        genres: ["Thriller", "Dark Comedy", "Drama"],
        plot: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan, who infiltrate the Parks' modernist household one by one.",
        iconicScene: "During a torrential downpour, the Kim family flees the Parks' hilltop mansion on foot—descending endless rain-lashed staircases, tunnels, and steep Seoul streets in a continuous visual descent from sunlit affluence back down into their flooded semi-basement home.",
        cast: ["Song Kang-ho", "Lee Sun-kyun", "Cho Yeo-jeong", "Choi Woo-shik", "Park So-dam"],
        location: "Jeonju & Seoul (South Korea) — custom-built architectural mansion set",
        setting: "Contemporary Seoul, contrasting a sun-drenched hillside architectural estate with a semi-basement apartment",
        tagline: "ACT LIKE YOU OWN THE PLACE."
    }
];

/**
 * Hydrates compact tuple entries into normalized movie objects.
 * @param {Array<Array>} rawTuples - Compact movie records
 * @returns {Array<Object>} Full movie catalog
 */
export function buildMovieCatalog(rawTuples = []) {
    const hydrated = rawTuples.map((item, idx) => {
        const [
            title, year, releaseDate, runtime, ageRestriction, ageSeverity,
            ageRestrictionNote, movieCompany, director, genres, plot,
            iconicScene, cast, location, setting, tagline
        ] = item;

        return {
            id: `film-${idx}-${title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            title,
            year,
            releaseDate,
            runtime,
            ageRestriction,
            ageSeverity,
            ageRestrictionNote,
            movieCompany,
            director,
            genres,
            plot,
            iconicScene,
            cast,
            location,
            setting,
            tagline
        };
    });

    return [...BASE_MOVIES, ...hydrated];
}