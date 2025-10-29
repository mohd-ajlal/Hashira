const fs = require('fs');

function parseBase(value, base) {
    let result = 0n;
    const baseN = BigInt(base);

    for (const char of value) {
        let digit;
        if (char >= '0' && char <= '9') {
            digit = parseInt(char, 10);
        } else if (char >= 'a' && char <= 'z') {
            digit = char.charCodeAt(0) - 'a'.charCodeAt(0) + 10;
        } else if (char >= 'A' && char <= 'Z') {
            digit = char.charCodeAt(0) - 'A'.charCodeAt(0) + 10;
        } else {
            throw new Error(`Invalid character in value: ${char}`);
        }

        if (digit >= base) {
            throw new Error(`Digit ${digit} ('${char}') is out of bounds for base ${base}`);
        }

        result = result * baseN + BigInt(digit);
    }
    return result;
}

function findConstantTerm(jsonData) {
    const n = jsonData.keys.n;
    const k = jsonData.keys.k;
    const X = [];
    const Y = [];

    console.log(`n (total roots): ${n}`);
    console.log(`k (minimum required): ${k}`);
    console.log(`Polynomial degree: ${k - 1}\n`);
    
    for (let j = 1; j <= k; j++) {
        const pointData = jsonData[String(j)];
        if (!pointData) {
            throw new Error(`Missing data for point x=${j}`);
        }
        
        const xVal = BigInt(j);
        const base = parseInt(pointData.base, 10);
        const value = pointData.value;
        
        const yVal = parseBase(value, base);
        
        X.push(xVal);
        Y.push(yVal); 
        
        console.log(`Point ${j}: base=${base}, value=${value} => (${xVal}, ${yVal})`);
    }
    
    console.log(`\nUsing first ${k} points for Lagrange interpolation\n`);

    let constantTermC = 0n;

    for (let j = 0; j < k; j++) {
        let numerator = 1n;
        let denominator = 1n;

        for (let i = 0; i < k; i++) {
            if (i === j) {
                continue;
            }
            numerator = numerator * (-X[i]);
            denominator = denominator * (X[j] - X[i]);
        }

        const lagrangeBasis = numerator / denominator;
        const term = Y[j] * lagrangeBasis;
        
        console.log(`L_${j}(0) * y_${j} = ${lagrangeBasis} * ${Y[j]} = ${term}`);
        
        constantTermC = constantTermC + term;
    }

    return constantTermC;
}

function processFile(filename) {
    try {
        console.log("=".repeat(70));
        console.log(`Processing: ${filename}`);
        console.log("=".repeat(70));
        
        const data = fs.readFileSync(filename, 'utf8');
        const jsonData = JSON.parse(data);
        
        const result = findConstantTerm(jsonData);
        
        console.log(`\n${"=".repeat(70)}`);
        console.log(`✓ SECRET (Constant Term c): ${result.toString()}`);
        console.log("=".repeat(70));
        
        return result.toString();
    } catch (error) {
        console.error(`Error processing ${filename}:`, error.message);
        console.error(error.stack);
        return null;
    }
}

const result1 = processFile('input1.json');
console.log("\n\n");
const result2 = processFile('input2.json');

console.log("\n\n" + "=".repeat(70));
console.log("SUMMARY");
console.log("=".repeat(70));
console.log(`input1.json => Secret: ${result1}`);
console.log(`input2.json => Secret: ${result2}`);
console.log("=".repeat(70));