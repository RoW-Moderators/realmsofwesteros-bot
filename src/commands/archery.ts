export function ProcessArchery(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    if (lines.length < 2) {
        return 'Invalid format: An archery contest requires at least two competitors.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Store the names and bonuses of each competitor and initialise their score to zero.
    const competitors: [string, number, number][] = [];

    // Process each line.
    for (const line of lines) {
        // Extract the name and bonus.
        const match: RegExpMatchArray | null = line.match(/^(.+?)\s+([+-]?\d+)$/);

        // Validate the line.
        if (!match) {
            return `Invalid format: "${line}" must contain a name and a bonus.\n\n` +
                '---\n\n' +
                '*I am a bot for r/RealmsOfWesteros, beep boop.*';
        }

        // Store the parameters
        competitors.push([match[1]!.trim(),parseInt(match[2]!, 10),0]);
    }

    // Initialise array to store the results of each round of archery.
    const rollResults: string[] = ['### **Rolls**'];

    // Roll the archery contest.
    for (const competitor of competitors) {
        // Store the seven rolls.
        const competitorRolls: string[] = [];

        for (let i = 0; i < 7; i++) {
            const roll: number = Math.floor(Math.random() * 75) + 1;
            const total: number = roll + competitor[1];

            competitorRolls.push(`(${roll})${competitor[1] > 0 ? `+${competitor[1]}` : competitor[1] < 0 ? `${competitor[1]}` : ''} = ${total}`);

            if (roll === 75) {
                competitor[2] += 20;
            } else if (total >= 73) {
                competitor[2] += 10;
            } else if (total >= 70) {
                competitor[2] += 9;
            } else if (total >= 66) {
                competitor[2] += 8;
            } else if (total >= 61) {
                competitor[2] += 7;
            } else if (total >= 55) {
                competitor[2] += 6;
            } else if (total >= 48) {
                competitor[2] += 5;
            } else if (total >= 40) {
                competitor[2] += 4;
            } else if (total >= 31) {
                competitor[2] += 3;
            } else if (total >= 21) {
                competitor[2] += 2;
            } else if (total >= 10) {
                competitor[2] += 1;
            } else {
                competitor[2] += 0;
            }
        }

        // Store the competitor's results on a single line.
        rollResults.push(`**${competitor[0]}:** ${competitorRolls.join(', ')}`);
    }

    // Initialise overall array to store the final results.
    const results: string[] = [rollResults.join('\n\n')];

    // Sort competitors by score, highest first.
    competitors.sort((a, b) => b[2] - a[2]);

    // Find the highest score.
    const highestScore: number = Math.max(...competitors.map(competitor => competitor[2]));

    // Find all competitors with the highest score.
    const highestScorers = competitors.filter(competitor => competitor[2] === highestScore);

    // Generate the melee winner announcement.
    const winnerAnnouncement: string = highestScorers.length === 1 ? `${highestScorers[0]![0]} wins the archery contest with ${highestScore} points!` : `${highestScorers.length === 2 ? `${highestScorers[0]![0]} and ${highestScorers[1]![0]}` : `${highestScorers.slice(0, -1).map(competitor => competitor[0]).join(', ')}, and ${highestScorers[highestScorers.length - 1]![0]}`} tie with ${highestScore} points each! The host must now decide a winner!`;

    // Generate the final leaderboard.
    const leaderboard: string[] = competitors.map((competitor, index) => `${index + 1}. **${competitor[0]}:** ${competitor[2]} points`);

    // Add leaderboard to results.
    results.push('### **Final Standings**\n\n'
        + '*' + winnerAnnouncement + '*\n\n'
        + `${leaderboard.join('\n')}`
    );

    // Add signature.
    results.push('*I am a bot for r/RealmsOfWesteros, beep boop.*')

    // Generate the final comment body.
    return results.join('\n\n---\n\n');
}