// Pitch Multipliers (Rise/12)
const PITCH_FACTORS = {
    0: 1.0,      // Flat
    1: 1.003,
    2: 1.014,
    3: 1.031,
    4: 1.054,    // Standard Low
    5: 1.083,
    6: 1.118,    // Standard
    7: 1.158,
    8: 1.202,
    9: 1.250,
    10: 1.302,
    11: 1.357,
    12: 1.414    // Steep
};

// Inputs
const inputs = {
    length: document.getElementById('length'),
    width: document.getElementById('width'),
    pitch: document.getElementById('pitch'),
    overhang: document.getElementById('overhang'),
    waste: document.getElementById('waste'),
    price: document.getElementById('price')
};

// Outputs
const outputs = {
    pitchDisplay: document.getElementById('pitch-display'),
    roofAngle: document.getElementById('roof-angle'),
    overhangVal: document.getElementById('overhang-val'),
    wasteVal: document.getElementById('waste-val'),

    totalSqft: document.getElementById('total-sqft'),
    totalSquares: document.getElementById('total-squares'),

    // BOM
    bundles: document.getElementById('bundles-count'),
    underlayment: document.getElementById('underlayment-count'),
    nails: document.getElementById('nails-count'),
    ridge: document.getElementById('ridge-bundles'),
    dripEdge: document.getElementById('drip-edge-count'),
    iceWater: document.getElementById('ice-water-count'),

    totalCost: document.getElementById('total-cost')
};

function init() {
    // Add event listeners to all inputs
    Object.values(inputs).forEach(input => {
        input.addEventListener('input', calculate);
    });

    calculate();
}

function calculate() {
    // 1. Get Values
    const L = parseFloat(inputs.length.value) || 0;
    const W = parseFloat(inputs.width.value) || 0;
    const pitch = parseInt(inputs.pitch.value) || 0;
    const overhangInches = parseInt(inputs.overhang.value) || 0;
    const wastePercent = parseInt(inputs.waste.value) || 0;
    const pricePerBundle = parseFloat(inputs.price.value) || 0;

    // 2. Update Visuals
    outputs.pitchDisplay.innerText = `${pitch}/12`;
    outputs.overhangVal.innerText = `${overhangInches}"`;
    outputs.wasteVal.innerText = `${wastePercent}%`;

    // Update Triangle Height visually to represent pitch
    // Base is constant, height grows. 12/12 = 1:1 ratio.
    const triangleHeight = (pitch / 12) * 60; // Max height approx 60px
    outputs.roofAngle.style.borderBottomWidth = `${Math.max(10, triangleHeight)}px`;

    // 3. Core Math
    const overhangFt = overhangInches / 12;
    const multiplier = PITCH_FACTORS[pitch] || 1.118;

    // Effective footprint with overhangs
    const effL = L + (overhangFt * 2);
    const effW = W + (overhangFt * 2);

    // Initial Flat Area
    const flatArea = effL * effW;

    // True Roof Area (with slope correction)
    const trueArea = flatArea * multiplier;

    // Add Waste
    const areaWithWaste = trueArea * (1 + (wastePercent / 100));

    // Squares (1 Square = 100 sq ft)
    const squares = areaWithWaste / 100;

    // 4. Update BOM

    // Shingles (Standard 3 bundles per square)
    const bundlesNeeded = Math.ceil(squares * 3);

    // Underlayment (Standard roll covers ~10 squares / 1000 sq ft)
    const underlaymentRolls = Math.ceil(squares / 10);

    // Nails (Approx 320 nails per square for 4-nail pattern + waste)
    // Coil box usually 7200 nails. Standard box 5lbs varies. 
    // Simplified: 1 box covers ~20 squares.
    const nailBoxes = Math.ceil(squares / 20);

    // Drip Edge (Perimeter)
    const perimeter = (effL + effW) * 2;
    const dripEdgePieces = Math.ceil(perimeter / 10); // 10ft pieces

    // Hip & Ridge (Length of roof for simple gable)
    // 1 bundle covers ~33 linear feet
    const ridgeLen = effL;
    // Factor in hips for complex roofs? For now keeping simple.
    const ridgeBundles = Math.ceil(ridgeLen / 33);

    // Ice & Water (Eaves + Valleys) 
    // Heuristic: Perimeter * 3ft wide? 
    // Standard roll is 3ft x 66ft = 200 sq ft.
    // Let's assume 1 row along eaves.
    const iceWaterArea = perimeter * 3;
    const iceWaterRolls = Math.ceil(iceWaterArea / 200);

    // 5. Render
    outputs.totalSqft.innerText = Math.round(trueArea).toLocaleString();
    outputs.totalSquares.innerText = squares.toFixed(1);

    outputs.bundles.innerText = bundlesNeeded;
    outputs.underlayment.innerText = underlaymentRolls;
    outputs.nails.innerText = nailBoxes;
    outputs.dripEdge.innerText = dripEdgePieces;
    outputs.ridge.innerText = ridgeBundles;
    outputs.iceWater.innerText = iceWaterRolls;

    // Cost
    const totalMatCost = bundlesNeeded * pricePerBundle;
    outputs.totalCost.innerText = `$${totalMatCost.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

// Initialize
init();
