export function ProcessRoll(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);
    
    // Store the results of each roll.
    const results: string[] = [];

    // Process each line as a separate roll.
    for (const line of lines) {
        // Extract dice notation and roll name.
        const rollMatch: RegExpMatchArray | null = line.match(/^(\d+)d(\d+)([+-]\d+)?(?:\s+(.+))?$/i);

        // Skip invalid lines.
        if (!rollMatch) {
            return `Invalid roll: ${line}\n\n` +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
        }

        // Extract dice count, dice sides, modifier, and roll name.
        const diceCount: number = parseInt(rollMatch[1] ?? '0', 10);
        const diceSides: number = parseInt(rollMatch[2] ?? '0', 10);
        const modifier: number = parseInt(rollMatch[3] ?? '0', 10);
        const modifierText = modifier > 0 ? `+${modifier}` : modifier < 0 ? `${modifier}` : '';
        const rollName: string = rollMatch[4]?.trim() ?? '';

        // Validate dice values.
        if (
            !Number.isSafeInteger(diceCount) ||
            !Number.isSafeInteger(diceSides) ||
            diceCount < 1 ||
            diceSides < 1
        ) {
            return `Invalid dice: ${line}\n\n` +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
        }

        // Generate individual dice results.
        const individualRolls: number[] = [];
        for (let i = 0; i < diceCount; i++) {
            individualRolls.push(Math.floor(Math.random() * diceSides) + 1);
        }

        // Calculate the total, including any modifier.
        const total: number = individualRolls.reduce((sum, roll) => sum + roll, 0) + modifier;

        // Store the result.
        results.push(`${diceCount}d${diceSides}${modifierText}${rollName ? ` ${rollName}` : ''}: (${individualRolls.join('+')})${modifierText} = ${total}`);
    }

    // Add signature.
    results.push('*I am a bot for r/RealmsOfWesteros, beep boop.*')

    // Generate the final comment body.
    return results.join('\n\n---\n\n');
}