export function ProcessDuel(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    // Ensure exactly two lines have been submitted.
    if (lines.length !== 2) {
        return 'Invalid format: You must submit exactly two duellists.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Extract the names, Duel bonuses, total Morale, Damage bonuses, and Morale Thresholds from the lines.
    const match1: RegExpMatchArray | null | undefined = lines[0]?.match(/^(.+?)\s+([+-]?\d+)\s+(\d+)\s+([+-]?\d+)\s+(\d+)$/);
    const match2: RegExpMatchArray | null | undefined = lines[1]?.match(/^(.+?)\s+([+-]?\d+)\s+(\d+)\s+([+-]?\d+)\s+(\d+)$/);

    // Validate both lines.
    if (!match1 || !match2) {
        return 'Invalid format: Each line must contain a name, a Duel Bonus, starting Morale, a Damage Bonus, and a Morale Threshold.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Store the names and statistics.
    const name1: string = match1[1]!.trim();
    let duelBonus1: number = parseInt(match1[2]!, 10);
    let morale1: number = parseInt(match1[3]!, 10);
    const damageBonus1: number = parseInt(match1[4]!, 10);
    const moraleThreshold1: number = parseInt(match1[5]!, 10);
    const name2: string = match2[1]!.trim();
    let duelBonus2: number = parseInt(match2[2]!, 10);
    let morale2: number = parseInt(match2[3]!, 10);
    const damageBonus2: number = parseInt(match2[4]!, 10);
    const moraleThreshold2: number = parseInt(match2[5]!, 10);

    // Initialise array to store the results of each round of the duel.
    const results: string[] = [`## **Duel Between ${name1} and ${name2}**`];

    // Roll the duel.
    let roundCount: number = 1
    while (true) {
        // Initialise array to store the results of this round.
        const roundResult: string[] = [`### **Round ${roundCount}**`]

        // Get rolls for each duellist.
        const roll1: number = Math.floor(Math.random() * 20) + 1;
        const total1: number = roll1 + duelBonus1;
        const roll2: number = Math.floor(Math.random() * 20) + 1;
        const total2: number = roll2 + duelBonus2;
        const damageRolls: number[] = [Math.floor(Math.random() * 5) + 1,Math.floor(Math.random() * 5) + 1];
        const damageTotal1: number = damageRolls.reduce((sum, roll) => sum + roll, 0) + damageBonus1;
        const damageTotal2: number = damageRolls.reduce((sum, roll) => sum + roll, 0) + damageBonus2;

        // Store the roll results.
        roundResult.push(`**${name1} [${morale1}/${moraleThreshold1}]:** (${roll1})${duelBonus1 > 0 ? `+${duelBonus1}` : duelBonus1 < 0 ? `${duelBonus1}` : ''} = ${total1}`);
        roundResult.push(`**${name2} [${morale2}/${moraleThreshold2}]:** (${roll2})${duelBonus2 > 0 ? `+${duelBonus2}` : duelBonus2 < 0 ? `${duelBonus2}` : ''} = ${total2}`);

        // Determine the outcome of the round.
        if (total1 > total2) {
            // Add damage roll results.
            roundResult.push(`**Damage:** (${damageRolls.join('+')})${damageBonus1 > 0 ? `+${damageBonus1}` : damageBonus1 < 0 ? `${damageBonus1}` : ''} = ${damageTotal1}`);

            // Reduce the opponent's morale.
            morale2 -= damageTotal1;

            // Check if the duellist landed a critical strike.
            if (roll1 == 20) {
                // Reduce opponent's Duel Bonus.
                duelBonus2 -= 2;

                // Make injury roll.
                const criticalStrikeInjuryRoll: number = Math.floor(Math.random() *20) + 1;

                // Push results to array.
                roundResult.push(`*${name1} lands a Critical Strike on ${name2}, dealing ${damageTotal1} damage and a ${criticalStrikeInjuryRoll <= 5 ? 'Major Injury' : 'Minor Injury'}!*`);
            }
            else {
                // Push results to array.
                roundResult.push(`*${name1} lands a blow on ${name2}, dealing ${damageTotal1} damage!*`);
            }

            // Check if opponent is defeated.
            if (morale2 <= moraleThreshold2) {
                // Check if opponent is at 0 or less Morale.
                if (morale2 <= 0) {
                    // Make injury roll.
                    const defeatedInjuryRoll: number = Math.floor(Math.random() *20) + 1;

                    // Push results to array.
                    roundResult.push(`*${name2} is brought to ${morale2} Morale and defeated, and ${defeatedInjuryRoll <= 5 ? 'is killed' : defeatedInjuryRoll <= 10 ? 'suffers a Critical Injury' : 'suffers a Major Injury'}!*`)
                }
                else {
                    // Push results to array.
                    roundResult.push(`*${name2} is brought to ${morale2} Morale and defeated!*`);
                }
            }
        }
        else if (total2 > total1) {
            // Add damage roll results.
            roundResult.push(`**Damage:** (${damageRolls.join('+')})${damageBonus2 > 0 ? `+${damageBonus2}` : damageBonus2 < 0 ? `${damageBonus2}` : ''} = ${damageTotal2}`);

            // Reduce the opponent's morale.
            morale1 -= damageTotal2;

            // Check if the duellist landed a critical strike.
            if (roll1 == 20) {
                // Reduce opponent's Duel Bonus.
                duelBonus1 -= 2;

                // Make injury roll.
                const criticalStrikeInjuryRoll: number = Math.floor(Math.random() *20) + 1;

                // Push results to array.
                roundResult.push(`*${name2} lands a Critical Strike on ${name1}, dealing ${damageTotal2} damage and a ${criticalStrikeInjuryRoll <= 5 ? 'Major Injury' : 'Minor Injury'}!*`);
            }
            else {
                // Push results to array.
                roundResult.push(`*${name2} lands a blow on ${name1}, dealing ${damageTotal2} damage!*`);
            }

            // Check if opponent is defeated.
            if (morale1 <= moraleThreshold1) {
                // Check if opponent is at 0 or less Morale.
                if (morale1 <= 0) {
                    // Make injury roll.
                    const defeatedInjuryRoll: number = Math.floor(Math.random() *20) + 1;

                    // Push results to array.
                    roundResult.push(`*${name1} is brought to ${morale1} Morale and defeated, and ${defeatedInjuryRoll <= 5 ? 'is killed' : defeatedInjuryRoll <= 10 ? 'suffers a Critical Injury' : 'suffers a Major Injury'}!*`)
                }
                else {
                    // Push results to array.
                    roundResult.push(`*${name1} is brought to ${morale1} Morale and defeated!*`);
                }
            }
        }
        else {
            roundResult.push(`*${name1} and ${name2} clash weapons, neither able to strike the other!*`);
        }

        // Store tilt results in the results.
        results.push(roundResult.join('\n\n'))

        // Increment tilt count.
        roundCount++;

        if (morale1 <= moraleThreshold1 || morale2 <= moraleThreshold2) {
            break;
        }
    }

    // Add signature.
    results.push('*I am a bot for r/RealmsOfWesteros, beep boop.*')

    // Generate the final comment body.
    return results.join('\n\n---\n\n');
}