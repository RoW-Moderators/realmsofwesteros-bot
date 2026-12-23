export function ProcessMelee(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    if (lines.length < 2) {
        return 'Invalid format: A melee requires at least two competitors.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Store the names and bonuses of each competitor, initialise their defeated status to false, their score to zero, their base roll to -1, and their total roll to -1.
    const competitors: [string, number, boolean, number, number, number][] = [];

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
        competitors.push([match[1]!.trim(),parseInt(match[2]!, 10),false,0,-1,-1]);
    }

    // Initialise array to store the results of each round of the melee.
    const results: string[] = [];

    // Roll the melee.
    let roundCount: number = 1
    let remainingCompetitors: number = competitors.length;
    while (true) {
        // Initialise array to store the results of this round.
        const roundResult: string[] = [`### **Round ${roundCount}**`]

        // Get rolls for each competitor.
        for (const competitor of competitors) {
            if (competitor[2] === false) {
                competitor[4] = Math.floor(Math.random() * 50) + 1;
                competitor[5] = competitor[4] + competitor[1];
                roundResult.push(`**${competitor[0]}:** (${competitor[4]})${competitor[1] > 0 ? `+${competitor[1]}` : competitor[1] < 0 ? `${competitor[1]}` : ''} = ${competitor[5]}`);
            }
        }

        // Check if all remaining competitors rolled the same value.
        const allSameRoll: boolean = competitors.filter(competitor => competitor[2] === false).every((competitor, _, remaining) => competitor[5] === remaining[0]![5]);

        if (allSameRoll) {
            roundResult.push(`*All rolls tied! No competitor is eliminated!*`);

            // Store round results in the results.
            results.push(roundResult.join('\n\n'))

            // Increment round count.
            roundCount++;
        }
        else {
            // Find the highest roll among remaining competitors.
            const highestRoll: number = Math.max(...competitors.filter(competitor => competitor[2] === false).map(competitor => competitor[5]));

            // Find all competitors who achieved the highest roll.
            const highestRollCompetitors = competitors.filter(competitor => competitor[2] === false && competitor[5] === highestRoll);

            // Randomly select one of the highest-rolling competitors.
            const highestCompetitor = highestRollCompetitors[Math.floor(Math.random() * highestRollCompetitors.length)];

            // Find the lowest roll among remaining competitors.
            const lowestRoll: number = Math.min(...competitors.filter(competitor => competitor[2] === false).map(competitor => competitor[5]));

            // Find all competitors who achieved the lowest roll, mark them as defeated and reset their rolls.
            const lowestRollCompetitors = competitors.filter(competitor => {
                if (competitor[2] === false && competitor[5] === lowestRoll) {
                    // Mark competitor as defeated.
                    competitor[2] = true;
                    
                    // Reset rolls.
                    competitor[4] = -1;
                    competitor[5] = -1;

                    return true;
                }
                return false;
            });

            // Calculate placement points based on the number of competitors remaining.
            const placementPoints: number = remainingCompetitors - lowestRollCompetitors.length >= 1 ? Math.max(1, 10 - (remainingCompetitors - lowestRollCompetitors.length + 1)) : 0;

            // Award the same placement points to every eliminated competitor.
            for (const competitor of lowestRollCompetitors) {
                competitor[3] += placementPoints;
            }

            // Update the remaining competitor count.
            remainingCompetitors -= lowestRollCompetitors.length;

            // Add 1 point per elimination to the highest rolling competitor's score.
            highestCompetitor![3]+= lowestRollCompetitors.length;

            // Add final round result
            roundResult.push(`${highestCompetitor![0]} eliminates ${lowestRollCompetitors.length === 1 ? lowestRollCompetitors[0]![0] : lowestRollCompetitors.length === 2 ? `${lowestRollCompetitors[0]![0]} and ${lowestRollCompetitors[1]![0]}` : `${lowestRollCompetitors.slice(0, -1).map(competitor => competitor[0]).join(', ')}, and ${lowestRollCompetitors[lowestRollCompetitors.length - 1]![0]}`}!`);
        
            // Store round results in the results.
            results.push(roundResult.join('\n\n'))

            // Increment round count.
            roundCount++;

            // Check if someone has won the melee
            if (remainingCompetitors == 1) {
                // Award placement points
                highestCompetitor![3]+= 10;

                // End loop
                break;
            }
        }
    }

    // Sort competitors by score, highest first.
    competitors.sort((a, b) => b[3] - a[3]);

    // Find the highest score.
    const highestScore: number = Math.max(...competitors.map(competitor => competitor[3]));

    // Find all competitors with the highest score.
    const highestScorers = competitors.filter(competitor => competitor[3] === highestScore);

    // Generate the melee winner announcement.
    const winnerAnnouncement: string = highestScorers.length === 1 ? `${highestScorers[0]![0]} wins the melee with ${highestScore} points!` : `${highestScorers.length === 2 ? `${highestScorers[0]![0]} and ${highestScorers[1]![0]}` : `${highestScorers.slice(0, -1).map(competitor => competitor[0]).join(', ')}, and ${highestScorers[highestScorers.length - 1]![0]}`} tie with ${highestScore} points each! The host must now decide a winner!`;

    // Generate the final leaderboard.
    const leaderboard: string[] = competitors.map((competitor, index) => `${index + 1}. **${competitor[0]}:** ${competitor[3]} points`);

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