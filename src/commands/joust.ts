export function ProcessJoust(body:string): string {
    // Normalise the body into individual lines.
    const lines: string[] = body
        .replace(/\r\n/g, '\n')
        .split(/\n+/)
        .map(line => line.trim())
        .filter(line => line.length > 0);

    // Ensure exactly two lines have been submitted.
    if (lines.length !== 2) {
        return 'Invalid format: You must submit exactly two jousters.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Extract the names and bonuses from the lines.
    const match1: RegExpMatchArray | null | undefined = lines[0]?.match(/^(.+?)\s+([+-]?\d+)$/);
    const match2: RegExpMatchArray | null | undefined = lines[1]?.match(/^(.+?)\s+([+-]?\d+)$/);

    // Validate both lines.
    if (!match1 || !match2) {
        return 'Invalid format: Each line must contain a name and a bonus.\n\n' +
            '---\n\n' +
            '*I am a bot for r/RealmsOfWesteros, beep boop.*';
    }

    // Store the names and bonuses.
    const name1: string = match1[1]!.trim();
    var bonus1: number = parseInt(match1[2]!, 10);
    const name2: string = match2[1]!.trim();
    var bonus2: number = parseInt(match2[2]!, 10);

    // Initialise array to store the results of each tilt of the joust.
    const results: string[] = [`## **Joust Between ${name1} and ${name2}**`];

    // Roll the joust.
    var brokenLances1: number = 0;
    var brokenLances2: number = 0;
    var unhorsed1: boolean = false;
    var unhorsed2: boolean = false;
    var tiltCount: number = 1
    while (true) {
        // Initialise array to store the results of this tilt.
        const tiltResult: string[] = [`### **Tilt ${tiltCount}**`]

        // Get rolls for each jouster.
        const rolls1: number[] = [Math.floor(Math.random() * 20) + 1,Math.floor(Math.random() * 20) + 1,Math.floor(Math.random() * 20) + 1];
        const total1: number = rolls1.reduce((sum, roll) => sum + roll, 0) + bonus1;
        const rolls2: number[] = [Math.floor(Math.random() * 20) + 1,Math.floor(Math.random() * 20) + 1,Math.floor(Math.random() * 20) + 1];
        const total2: number = rolls2.reduce((sum, roll) => sum + roll, 0) + bonus2;

        // Store the roll results.
        tiltResult.push(`**${name1}:** (${rolls1.join('+')})${bonus1 > 0 ? `+${bonus1}` : bonus1 < 0 ? `${bonus1}` : ''} = ${total1}`);
        tiltResult.push(`**${name2}:** (${rolls2.join('+')})${bonus2 > 0 ? `+${bonus2}` : bonus2 < 0 ? `${bonus2}` : ''} = ${total2}`);

        // Determine the outcome of the tilt.
        if (total1 > total2) {
            const difference: number = total1 - total2;
            if (difference > 25) {
                var unhorsed2 = true;
                tiltResult.push(`*${name1} unhorses ${name2}, winning the joust!*`)
            }
            else if (difference > 15) {
                brokenLances1++;
                bonus1 += 7;
                tiltResult.push(`*${name1} breaks their ${brokenLances1 === 1 ? 'first' : brokenLances1 === 2 ? 'second' : 'third'} lance${brokenLances1 >= 3 ? ', winning the joust!' : '!'}*`);
            }
            else if (difference > 5) {
                bonus1 += 3;
                tiltResult.push(`*${name1} lands a strong hit!*`);
            }
            else {
                tiltResult.push(`*${name1} lands a glancing hit!*`);
            }
        }
        else if (total2 > total1) {
            const difference: number = total2 - total1;
            if (difference > 25) {
                var unhorsed1 = true;
                tiltResult.push(`*${name2} unhorses ${name1}, winning the joust!*`)
            }
            else if (difference > 15) {
                brokenLances2++;
                bonus2 += 7;
                tiltResult.push(`*${name2} breaks their ${brokenLances2 === 1 ? 'first' : brokenLances2 === 2 ? 'second' : 'third'} lance${brokenLances2 >= 3 ? ', winning the joust!' : '!'}*`);
            }
            else if (difference > 5) {
                bonus2 += 3;
                tiltResult.push(`*${name2} lands a strong hit!*`);
            }
            else {
                tiltResult.push(`*${name2} lands a glancing hit!*`);
            }
        }
        else {
            tiltResult.push(`*${name1} and ${name2} land glancing hits on each other!*`);
        }

        // List the current scores if the joust is not over.
        if (brokenLances1 < 3 && brokenLances2 < 3 && !unhorsed1 && !unhorsed2) {
            if (brokenLances1 > brokenLances2) {
                tiltResult.push(`*${name1} is currently winning with ${brokenLances1} broken lances to ${brokenLances2}!*`);
            }
            else if (brokenLances2 > brokenLances1) {
                tiltResult.push(`*${name2} is currently winning with ${brokenLances2} broken lances to ${brokenLances1}!*`);
            }
            else {
                tiltResult.push(`*${name1} and ${name2} are tied with ${brokenLances1} broken lances each!*`);
            }
        }

        // Store tilt results in the results.
        results.push(tiltResult.join('\n\n'))

        // Increment tilt count.
        tiltCount++;

        if (brokenLances1 >= 3 || brokenLances2 >= 3 || unhorsed1 || unhorsed2) {
            break;
        }
    }

    // Add signature.
    results.push('*I am a bot for r/RealmsOfWesteros, beep boop.*')

    // Generate the final comment body.
    return results.join('\n\n---\n\n');
}