const express = require("express");

const keccak256 = require("ethereum-cryptography/keccak.js").keccak256;
const secp256k1 = require("ethereum-cryptography/secp256k1").secp256k1;

const app = express();
const cors = require("cors");
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {
  "03d2036531cd430fe008e6cb7c2fa9b7c5d461dd81bfdbf06a0686d1302e97bfe6": 100,
  "0257cc4e81d1342f86eb8754d8fc7b8ad35c3cc37d6df48c8474e5ab287ebfb819": 50,
  "035de5a051cec79b4674da191b8e138c537467983a27fd8d0c2bfad5562bfc0680": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const transaction = req.body;
  const { sender, recipient, amount, hexSign } = transaction;

  const txData = { sender, recipient, amount: parseInt(amount) };
  const txString = JSON.stringify(txData, Object.keys(txData).sort());
  const txHash = keccak256(Uint8Array.from(txString, c => c.charCodeAt(0)));

  const isSigned = secp256k1.verify(hexSign, txHash, sender);

  console.log("Is signed:", isSigned);
  
  if (isSigned) {
    setInitialBalance(sender);
    setInitialBalance(recipient);

    if (balances[sender] < amount) {
      res.status(400).send({ message: "Not enough funds!" });
    } else {
      balances[sender] -= amount;
      balances[recipient] += amount;
      res.send({ balance: balances[sender] });
    }
  } else {
    res.status(400).send({ message: "Not signed!" });
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});

function setInitialBalance(address) {
  if (!balances[address]) {
    balances[address] = 0;
  }
}
