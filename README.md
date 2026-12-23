# Realms of Westeros Bot v1.0.0

## Overview

The **Realms of Westeros Bot** is a Reddit bot designed for the [r/RealmsOfWesteros](https://www.reddit.com/r/RealmsOfWesteros/) community. It provides automated dice rolls and resolves various competitions and combat encounters using the community's roleplaying game rules.

Users can interact with the bot by submitting a comment containing a command, the required information for that command, and a direct mention of [u/realmsofwesteros-bot](https://www.reddit.com/user/realmsofwesteros-bot).

The bot currently supports seven commands:

- `ROLL` – Rolls dice using specified dice notation.
- `JOUST` – Simulates a jousting contest between two competitors.
- `MELEE` – Simulates a melee involving multiple competitors.
- `ARCHERY` – Simulates an archery contest involving multiple competitors.
- `DUEL` – Simulates a duel between two combatants, including morale, damage, and injuries.
- `LAND BATTLE` – Resolves land battle encounters.
- `NAVAL BATTLE` – Resolves naval battle encounters.

The bot automatically processes valid requests and replies to the original comment with the results. Longer results may be divided into multiple consecutive comments.

As this bot is meant specifically for the [r/RealmsOfWesteros](https://www.reddit.com/r/RealmsOfWesteros/), it is not configurable or deployable on other subreddits. However, if you wish to utilise this bot's functions for your own community, you can find the public GitHub repo [here](https://github.com/RoW-Moderators/realmsofwesteros-bot).

## How to use the bot

Every command must follow the same general structure:

1. The first line must contain the command.
2. The following lines must contain the required information for that command.
3. The final non-empty line must directly mention `/u/realmsofwesteros-bot`.

Commands are not case-sensitive. Do not include square brackets around command names.

### General example

```text
MELEE

Ser Damon Morrigen +2

Ser Lyle Crakehall +0

/u/realmsofwesteros-bot
```

The bot will recognise the command, process the submitted information, and reply with the results.

**Important:**
- The command body must not be empty.
- Each command has its own required input format.
- Invalid formatting or unrecognised commands will result in an error message.
- Only one command can be executed per comment.

## Commands and formatting

### 1. ROLL

The `ROLL` command allows users to generate random dice rolls using standard dice notation.

**Format**

Each non-empty line represents a separate roll.

```text
ROLL

1d20 Roll1

3d6 Roll2

2d10+3 Roll3

/u/realmsofwesteros-bot
```

**Dice notation**

The general format is:

```text
XdY+/-Z Label
```

Where:

- `X` is the number of dice to roll.
- `Y` is the number of sides on each die.
- `Z` is an optional modifier.
- `Label` is an optional description of the roll.

Examples:

| Input | Description |
|---|---|
| `1d20` | Roll one 20-sided die. |
| `3d6` | Roll three 6-sided dice. |
| `2d10+3` | Roll two 10-sided dice and add 3. |
| `1d20-2 Initiative` | Roll one 20-sided die, subtract 2, and label the roll Initiative. |

**Example output**

```text
1d20 Roll1: 19
---
3d6 Roll2: 17 (6+6+5)
```

### 2. JOUST

The `JOUST` command simulates a jousting contest between two competitors using the Joust rules found [here](https://old.reddit.com/r/RealmsOfWesteros/wiki/tourney_rules#wiki_jousts).

**Format**

Exactly two non-empty lines must be submitted. Each line must contain the competitor's name followed by their signed jousting bonus.

```text
JOUST

Ser Rolland Storm +0

Ser Ryam Redwyne -3

/u/realmsofwesteros-bot
```

**Input requirements**

- Submit exactly two competitors.
- Each competitor must have a name.
- Each competitor must have a signed integer bonus (IE, +3 instead of 3, +0 instead of 0).
- Positive and negative bonuses are accepted.

### 3. MELEE

The `MELEE` command simulates a melee involving multiple competitors using the Melee rules found [here](https://old.reddit.com/r/RealmsOfWesteros/wiki/tourney_rules#wiki_melees).

**Format**

Each non-empty line must contain a competitor's name followed by their melee bonus.

```text
MELEE

Ser Damon Morrigen +2

Ser Lyle Crakehall +0

Ser Rolland Storm -1

Ser Ryam Redwyne +3

/u/realmsofwesteros-bot
```

**Input requirements**

- Submit at least two competitors.
- Each competitor must have a name.
- Each competitor must have a signed integer bonus (IE, +3 instead of 3, +0 instead of 0).
- Positive and negative bonuses are accepted.

### 4. ARCHERY

The `ARCHERY` command simulates an archery contest involving multiple competitors using the Archery Contest rules found [here](https://old.reddit.com/r/RealmsOfWesteros/wiki/tourney_rules#wiki_archery_contests).

**Format**

Each non-empty line must contain a competitor's name followed by their archery bonus.

```text
ARCHERY

Ser Damon Morrigen +2

Ser Lyle Crakehall +0

Ser Rolland Storm -1

/u/realmsofwesteros-bot
```

**Input requirements**

- Submit at least two competitors.
- Each competitor must have a name.
- Each competitor must have a signed integer bonus (IE, +3 instead of 3, +0 instead of 0).
- Positive and negative bonuses are accepted.

### 5. DUEL

The `DUEL` command simulates a duel between two combatants using the Duelling rules found [here](https://old.reddit.com/r/RealmsOfWesteros/wiki/duelling_rules).

**Format**

Exactly two non-empty lines must be submitted. Each line must contain five values in the following order:

```text
Name +/-DuelBonus Morale +/-DamageBonus MoraleThreshold
```

**Example**

```text
DUEL

Ser Damon Morrigen +2 30 +0 5

Ser Lyle Crakehall +4 30 +0 0

/u/realmsofwesteros-bot
```

**Input requirements**

| Value | Description |
|---|---|
| Name | The combatant's name. |
| Duel Bonus | The combatant's bonus to Duel Rolls. |
| Total Morale | The combatant's starting morale. |
| Damage Bonus | The combatant's bonus to Damage Rolls. |
| Morale Threshold | The morale level at which the combatant is defeated. |

- Submit exactly two combatants.
- Duel and Damage bonuses may be positive, negative, or zero.
- Morale and Morale Threshold must be non-negative integers with no sign (IE, no + or -).

### 6. LAND BATTLE

The `LAND BATTLE` command will be implemented in a later version.

### 7. NAVAL BATTLE

The `NAVAL BATTLE` command will be implemented in a later version.

---

## Troubleshooting

### The bot does not respond

Check that:

- The command is one of the seven accepted commands.
- The command is the first non-empty line.
- The comment contains the required information for the selected command.
- `/u/realmsofwesteros-bot` is directly mentioned on the final non-empty line.
- The comment follows the formatting requirements for the selected command.

### The bot reports an invalid format

Review the relevant command's formatting instructions and ensure that all required values are present and in the correct order.

### The bot does not recognise my command

Ensure that the command is written without square brackets. For example, use `MELEE`, not `[[MELEE]]`.

## Support

For assistance, questions, or to report an issue with the bot, contact the moderators of [r/RealmsOfWesteros](https://www.reddit.com/r/RealmsOfWesteros/).