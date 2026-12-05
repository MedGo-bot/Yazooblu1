
"""
bes_outkast_columns.py
Bes Outkast Society Magazine Editorial Desks & Columns

Editorial configuration for Yazooblu Studio OS.

Defines:
    BOS_COLUMNS       - Complete editorial desk configurations
    BOS_COLUMN_NAMES  - List of available editorial column names

Each editorial desk includes:
    id
    author
    focus
    recommended_channels
    sample_topics
"""

BOS_COLUMNS = {

    "Political Discord": {
        "id": "political_discord",
        "author": "Brandon Prescott",
        "focus": (
            "An independent examination of the political forces, ideological "
            "realignments, institutional power structures, and policy decisions "
            "shaping modern society. Political Discord moves beyond partisan "
            "talking points to examine the people, competing interests, economic "
            "pressures, and strategic calculations influencing the direction of "
            "government, business, and public policy. Written for readers who "
            "want to understand not simply what is happening, but who holds "
            "influence, what is at stake, and what comes next."
        ),
        "recommended_channels": ["LinkedIn", "X", "Substack"],
        "sample_topics": [
            "The New Political Fault Lines: Where Economic Interests and Ideology Collide",
            "Behind Closed Doors: The Influence Networks Reshaping Legislative Power",
            "The Politics of Leverage: How Institutional Influence Is Acquired and Exercised",
            "Corporate Governance in a Polarized Political Environment",
            "The Regulatory Chessboard: Understanding the Stakes Behind Policy Decisions",
            "Independent Thought in an Age of Political Tribalism",
        ],
    },

    "The Wealth Protocol": {
        "id": "wealth_protocol",
        "author": "Craig Wright",
        "focus": (
            "An examination of global capital, investment strategy, financial "
            "intelligence, and the psychology of high-stakes deal-making. "
            "The Wealth Protocol explores how influential investors, financial "
            "institutions, entrepreneurs, and market participants identify "
            "opportunities, manage exposure, structure transactions, and deploy "
            "capital. From global liquidity and emerging markets to negotiation "
            "strategy and the art of persuasion, the column follows the people, "
            "decisions, and financial forces moving wealth across industries "
            "and borders."
        ),
        "recommended_channels": ["LinkedIn", "Substack", "X"],
        "sample_topics": [
            "The Art of Persuasion: Structuring Terms in Multi-Tier Negotiations",
            "Following the Money: Asymmetric Capital Deployment in Volatile Markets",
            "Global Liquidity Vectors and Defensive Balance Sheet Positioning",
            "The Psychology of the Deal: Reading the Room When Millions Are on the Line",
            "Capital Allocation: How Strategic Investors Evaluate Opportunity and Risk",
            "The New Wealth Equation: Understanding the Forces Reshaping Global Investment",
        ],
    },

    "The Inner Square": {
        "id": "inner_square",
        "author": "Ms. Wilson",
        "focus": (
            "A thoughtful exploration of leadership as both an intellectual "
            "discipline and a lifelong practice. Through informed commentary, "
            "leadership literature, emerging workplace trends, and the ideas "
            "of influential thinkers, Ms. Wilson examines the principles "
            "that shape effective leaders and enduring organizations. "
            "The Inner Square explores executive judgment, emotional "
            "intelligence, organizational culture, strategic thinking, "
            "decision-making, mentorship, and the evolving expectations "
            "of modern leadership. From critical examinations of influential "
            "leadership books to the philosophies and practices transforming "
            "the workplace, this column challenges readers to think more "
            "deeply about what leadership demands, what makes it effective, "
            "and how great leaders continue to evolve."
        ),
        "recommended_channels": ["LinkedIn", "Substack", "Threads"],
        "sample_topics": [
            "The Leadership Reading Room: Books That Challenge the Way We Think About Leadership",
            "Beyond the Title: The Difference Between Holding Authority and Earning Influence",
            "The Evolution of Leadership: How Modern Expectations Are Reshaping the Executive Role",
            "The Thinking Leader: Why Intellectual Curiosity Is a Competitive Advantage",
            "Leading Through Uncertainty: The Judgment Required When the Answers Are Not Clear",
            "The Human Side of Leadership: Emotional Intelligence, Trust, and Organizational Performance",
            "Lessons from the Great Thinkers: Examining the Leadership Philosophies That Stand the Test of Time",
            "The Next Generation of Leaders: Mentorship, Adaptability, and the Changing Workplace",
            "Culture Is a Leadership Decision: How Executive Behavior Shapes Organizational Identity",
            "The Discipline of Reflection: Why Great Leaders Never Stop Learning",
        ],
    },

    "The Tactical Advantage": {
        "id": "tactical_advantage",
        "author": "Seth Green",
        "focus": (
            "An investigative look at the technologies, entrepreneurs, "
            "engineering breakthroughs, and strategic disruptions redefining "
            "the modern world. The Tactical Advantage examines the intersection "
            "of artificial intelligence, cybersecurity, enterprise technology, "
            "emerging infrastructure, automation, and technological innovation. "
            "From the visionaries building tomorrow's platforms to the "
            "competitive strategies transforming established industries, "
            "this column explores the technology, people, and ideas creating "
            "the next generation of market leaders."
        ),
        "recommended_channels": ["LinkedIn", "X", "Bluesky"],
        "sample_topics": [
            "Market-Shifting Disruptions: The Next Frontier of Enterprise Infrastructure",
            "Behind the Visionaries: Deconstructing the Strategies of Modern Technology Builders",
            "Autonomous Systems and AI Execution Models Rewriting Enterprise Operations",
            "Cybersecurity's New Frontier: The Emerging Economics of Digital Defense",
            "The Architecture of Innovation: How Technology Creates Competitive Advantages",
            "Capital Moats and Asymmetric Technology Plays in an Oversaturated Market",
        ],
    },

    "Whiskey with the Angels": {
        "id": "whiskey_angels",
        "author": "Editorial Desk",
        "focus": (
            "A refined exploration of the world's exceptional spirits, "
            "independent distilleries, artisanal craftsmanship, and the "
            "cultural traditions surrounding the art of the pour. Whiskey "
            "with the Angels goes beyond tasting notes to examine provenance, "
            "heritage, distilling techniques, aging, collecting, and the "
            "individuals preserving the traditions of exceptional spirits. "
            "An editorial destination for readers who appreciate craftsmanship, "
            "history, discovery, and the stories behind extraordinary bottles."
        ),
        "recommended_channels": ["Instagram", "Substack", "Threads"],
        "sample_topics": [
            "Single-Cask Provenance: The Chemistry of Oak, Time, and Maturation",
            "Artisanal Heritage: Independent Distilleries Challenging Mass Production",
            "The Anatomy of a Pour: Exploring Balance, Peat, Grain, and Character",
            "Rare Spirit Acquisition and the Preservation of Distilling Heritage",
            "Beyond the Label: The People and Places Behind Exceptional Whiskey",
            "The Collector's Perspective: Provenance, Rarity, and the Value of Time",
        ],
    },

    "Fashion with Juan": {
        "id": "fashion_with_juan",
        "author": "Juan Hernandez",
        "focus": (
            "An editorial exploration of personal style, modern tailoring, "
            "luxury fashion, and the psychology of presentation. Juan Hernandez "
            "examines how silhouette, proportion, fabric, color, and craftsmanship "
            "communicate identity, confidence, and intention. Moving beyond "
            "conventional fashion commentary, the column explores the relationship "
            "between personal expression and professional presence, the evolution "
            "of menswear and womenswear, and the influence of design on how "
            "individuals present themselves to the world."
        ),
        "recommended_channels": ["Instagram", "Pinterest", "YouTube", "TikTok"],
        "sample_topics": [
            "Transcending Convention: Sartorial Expression Through Silhouette and Structure",
            "Fear Versus Respect: The Psychology of Color and Tailoring",
            "Bespoke Craftsmanship Versus the Homogeneity of Off-the-Rack Luxury",
            "The Architecture of a Suit: Understanding Fit, Fabric, and Proportion",
            "Presence Versus Perception: The Language of Women's Power Dressing",
            "The Evolution of Modern Luxury: Where Heritage Meets Individual Expression",
        ],
    },

    "The Digital Arena": {
        "id": "digital_arena",
        "author": "Tammy Gale",
        "focus": (
            "An insider's examination of entertainment, celebrity culture, "
            "music, film, television, and the personalities shaping popular "
            "culture. From red carpet moments and emerging talent to the "
            "business interests and cultural conversations behind trending "
            "stories, The Digital Arena looks beyond the headlines to explore "
            "the people, creative decisions, and entertainment industry forces "
            "capturing public attention. A backstage perspective on the culture "
            "everyone is talking about."
        ),
        "recommended_channels": ["TikTok", "Instagram", "Threads", "X"],
        "sample_topics": [
            "Red Carpet Dispatches: Fashion, Influence, and the Stories Behind the Moment",
            "Behind the Trending Hits: How Digital Distribution Is Reshaping Pop Culture",
            "The Backstage Economy: Entertainment Power Players Calling the Shots",
            "The Next Generation of Hollywood: Emerging Talent and Changing Industry Dynamics",
            "Beyond the Screen: The Business of Film, Television, and Streaming",
            "Cultural Flashpoints: The Entertainment Stories Defining the Conversation",
        ],
    },

    "Legendary Rule": {
        "id": "legendary_rule",
        "author": "Editorial Desk",
        "focus": (
            "An exploration of extreme sports, extraordinary human performance, "
            "competitive ambition, and the pursuit of excellence at the limits "
            "of physical possibility. Legendary Rule chronicles the athletes, "
            "machines, engineering innovations, and mental disciplines defining "
            "high-performance environments. From motorsports and action sports "
            "to the psychology of risk and the evolution of elite competition, "
            "the column celebrates the people who continually redefine what "
            "is possible."
        ),
        "recommended_channels": ["YouTube", "Instagram", "TikTok"],
        "sample_topics": [
            "High-Velocity Physics: Pushing Machines and Athletes Beyond Conventional Limits",
            "The Psychology of the Line: Commitment When Hesitation Changes Everything",
            "Elite Athletes Redefining the Boundaries of Human Performance",
            "Precision Engineering and Telemetry in Extreme Performance Motorsports",
            "The Cost of Excellence: Training, Recovery, and the Pursuit of Competitive Longevity",
            "Beyond the Podium: The Mental Discipline Behind Legendary Performance",
        ],
    },

    "Run Out Boyz": {
        "id": "run_out_boyz",
        "author": "Editorial Desk",
        "focus": (
            "An investigative examination of criminal history, notorious "
            "heists, organized crime, financial deception, and the evolution "
            "of the modern underworld. Run Out Boyz approaches crime through "
            "historical research, forensic analysis, investigative reporting, "
            "and an examination of the social and economic forces behind "
            "criminal enterprises. From the personalities behind infamous "
            "cases to the investigative work that brings complex operations "
            "to light, the column explores the intersection of criminal "
            "ambition, institutional vulnerability, and accountability."
        ),
        "recommended_channels": ["YouTube", "Substack", "X"],
        "sample_topics": [
            "The Anatomy of a Historic Heist: Investigating the People and Events",
            "Inside Organized Crime: The Economics and Structures of Illicit Enterprises",
            "Digital Deception: How Cybercrime Has Changed Financial Investigations",
            "The Investigative Trail: How Law Enforcement Reconstructs Complex Criminal Cases",
            "Infamous Criminal Enterprises: Ambition, Influence, and the Cost of Exposure",
            "The Psychology of the Underworld: Power, Loyalty, and Betrayal",
        ],
    },

    "Edge of the World": {
        "id": "edge_of_the_world",
        "author": "Editorial Desk",
        "focus": (
            "A field guide to adventure, outdoor exploration, self-reliance, "
            "and the pursuit of experiences beyond familiar boundaries. "
            "Edge of the World explores the equipment, skills, philosophies, "
            "and preparation required to navigate remote environments. "
            "From wilderness travel and expedition planning to outdoor "
            "technology, precision equipment, and backcountry resilience, "
            "the column celebrates exploration and the individuals who "
            "find purpose in going farther."
        ),
        "recommended_channels": ["Instagram", "Pinterest", "YouTube"],
        "sample_topics": [
            "Remote Self-Reliance: Essential Field Equipment for Serious Expeditions",
            "Navigating Uncharted Terrain: Orientation and Preparation Beyond the Grid",
            "The Philosophy of the Backcountry: Silence, Solitude, and Physical Resilience",
            "Extreme Weather Loadouts: Selecting Equipment for Rugged Environments",
            "The Modern Explorer: Technology, Preparation, and Responsible Adventure",
            "Beyond the Trailhead: Destinations That Reward Curiosity and Preparation",
        ],
    },

    "Southern Grit": {
        "id": "southern_grit",
        "author": "Jimi Hollier",
        "focus": (
            "A study in refined Southern living, exploring the intersections "
            "of heritage, hospitality, architecture, culinary traditions, "
            "culture, and enduring character. Jimi Hollier examines the "
            "people, places, customs, and craftsmanship that give Southern "
            "living its distinctive identity. From historic estates and "
            "generational traditions to contemporary interpretations of "
            "hospitality and regional culture, Southern Grit celebrates "
            "a lifestyle rooted in authenticity, appreciation, and heritage."
        ),
        "recommended_channels": ["Substack", "Instagram", "Facebook"],
        "sample_topics": [
            "Refined Southern Hospitality: Rituals, Etiquette, and Time-Honored Living",
            "Heirloom Estates: The Architecture and Design of Southern Sanctuaries",
            "Generational Roots: Character, Family Heritage, and Agrarian Traditions",
            "Culinary Heritage: Preserving Slow-Cooked Traditions and Historic Recipes",
            "The Art of Southern Entertaining: Creating Experiences That Bring People Together",
            "The Modern South: Where Historic Character Meets Contemporary Living",
        ],
    },

    "Black Man on the Run": {
        "id": "black_man_on_the_run",
        "author": "Editorial Desk",
        "focus": (
            "A cinematic exploration of global mobility, cultural immersion, "
            "personal freedom, and the pursuit of a life without boundaries. "
            "Black Man on the Run examines the experiences, perspectives, "
            "and discoveries that emerge when individuals venture beyond "
            "familiar surroundings. Through travel narratives, cultural "
            "encounters, global destinations, and stories of personal "
            "independence, the column explores what it means to move through "
            "the world with curiosity, confidence, and purpose. Its guiding "
            "philosophy: Find what the world forgot."
        ),
        "recommended_channels": ["YouTube", "Instagram", "Substack"],
        "sample_topics": [
            "Sovereign Mobility: Navigating Global Destinations on Your Own Terms",
            "Beyond the Tourist Corridor: Discovering the Cultures Behind the Destinations",
            "The Borderless Mindset: Independence, Perspective, and Personal Agency",
            "Cinematic Dispatches: Moving Through the World With Purpose and Perspective",
            "The Art of Cultural Immersion: Learning From the Places We Visit",
            "Finding What the World Forgot: Experiences Beyond the Familiar",
        ],
    },

    "The Forge": {
        "id": "the_forge",
        "author": "Editorial Desk",
        "focus": (
            "An examination of personal transformation, discipline, "
            "resilience, ambition, and the deliberate construction of "
            "an enduring legacy. The Forge explores the internal work "
            "behind external achievement, examining the habits, decisions, "
            "experiences, and challenges that shape individual character. "
            "Through perspectives on self-mastery, professional development, "
            "reinvention, and perseverance, the column investigates what "
            "it takes to build a stronger version of oneself and sustain "
            "that growth over time."
        ),
        "recommended_channels": ["LinkedIn", "YouTube", "Substack"],
        "sample_topics": [
            "The Heat and the Anvil: Why Friction Can Become a Catalyst for Transformation",
            "Building an Enduring Legacy: The Daily Discipline Behind Long-Term Achievement",
            "Mental Iron: Developing Resilience When Circumstances Test Conviction",
            "The Architecture of Reinvention: Rebuilding Stronger After Professional Setbacks",
            "The Discipline of Ambition: Turning Intention Into Consistent Action",
            "The Long Game: Why Character Matters More Than Short-Term Recognition",
        ],
    },

    "Ask Fred": {
        "id": "ask_fred",
        "author": "Fred",
        "focus": (
            "A direct, engaging advice column addressing the professional, "
            "strategic, interpersonal, and personal questions that arise "
            "throughout life and business. Ask Fred brings practical "
            "perspective to complicated situations, unspoken professional "
            "expectations, leadership challenges, relationships, and "
            "everyday decisions. Through reader questions and candid "
            "commentary, Fred offers thoughtful guidance, challenges "
            "assumptions, and helps readers see situations from a "
            "different perspective."
        ),
        "recommended_channels": ["Substack", "X", "LinkedIn"],
        "sample_topics": [
            "Navigating Executive Crosscurrents and High-Stakes Professional Dilemmas",
            "Reader Q&A: Deciphering the Unspoken Rules of Business and Life",
            "Tactical Counsel: Making Difficult Decisions Under Pressure",
            "When Ambition Meets Opportunity: Knowing When to Take the Risk",
            "The Difficult Conversation: Addressing Conflict Without Losing Perspective",
            "Ask Fred: The Questions People Think About but Rarely Ask Out Loud",
        ],
    },
}


# Master list of editorial column names.
# Automatically generated from the BOS_COLUMNS configuration.

BOS_COLUMN_NAMES = list(BOS_COLUMNS.keys())


# Optional helper functions for Yazooblu Studio OS.

def get_column_names():
    """Return all available BOS editorial column names."""
    return BOS_COLUMN_NAMES.copy()


def get_column_details(column_name):
    """Return the configuration for a specific editorial column."""
    return BOS_COLUMNS.get(column_name)


def get_columns_by_author(author_name):
    """Return all editorial columns assigned to a particular author."""
    return {
        name: details
        for name, details in BOS_COLUMNS.items()
        if details["author"].lower() == author_name.lower()
    }


def get_recommended_channels(column_name):
    """Return the recommended distribution channels for a column."""
    column = get_column_details(column_name)
    return column["recommended_channels"] if column else []


def get_all_recommended_channels():
    """Return a deduplicated list of all recommended channels."""
    channels = set()

    for column in BOS_COLUMNS.values():
        channels.update(column["recommended_channels"])

    return sorted(channels)


if __name__ == "__main__":
    print("BES OUTKAST SOCIETY - EDITORIAL CONFIGURATION")
    print("=" * 55)
    print(f"Total Editorial Columns: {len(BOS_COLUMN_NAMES)}")
    print("\nAvailable Columns:")

    for index, name in enumerate(BOS_COLUMN_NAMES, start=1):
        details = BOS_COLUMNS[name]
        print(f"{index}. {name} | Author: {details['author']}")

    print("\nRecommended Distribution Channels:")
    for channel in get_all_recommended_channels():
        print(f"- {channel}")



    
   
