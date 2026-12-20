export function ProcessNavalBattle(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

        // Initialise array to store the results of each round of the battle.
    const results: string[] = ['Naval battles are not yet implemented.'];

    // Add signature.
    results.push('*I am a bot for r/RealmsOfWesteros, beep boop.*')

    // Generate the final comment body.
    return results.join('\n\n---\n\n');
}