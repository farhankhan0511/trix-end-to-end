const fs = require("fs");
const path = require("path");

// Path to your build-info file
const buildInfoPath = path.join(
  __dirname,
  "artifacts",
  "build-info",
  "02146d37715b96e56e7b4abea738b31b.json"
);

// Read and parse the JSON
const buildInfo = JSON.parse(fs.readFileSync(buildInfoPath, "utf8"));

// Find the ABI for PlayGame
const contracts = buildInfo.output.contracts;
for (const file in contracts) {
  if (contracts[file].PlayGame) {
    console.log("ABI for PlayGame:");
    console.log(
      JSON.stringify(contracts[file].PlayGame.abi, null, 2)
    );
  }
}
