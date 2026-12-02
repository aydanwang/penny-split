const bill = document.querySelector("#bill");
const tip = document.querySelector("#tip");
const people = document.querySelector("#people");
const result = document.querySelector("#result");
const message = document.querySelector("#message");
const shares = document.querySelector("#shares");
const presets = document.querySelectorAll("[data-tip]");
const integers = new Intl.NumberFormat("en-US");

// Parse money and percentages as hundredths so rounding happens only once.
function hundredths(value) {
  const match = /^(\d*)(?:\.(\d{0,2}))?$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return null;
  return BigInt(match[1] || "0") * 100n + BigInt((match[2] || "").padEnd(2, "0"));
}

function dollars(cents) {
  const whole = integers.format(cents / 100n);
  return "$" + whole + "." + String(cents % 100n).padStart(2, "0");
}

function addShare(count, cents) {
  const row = document.createElement("div");
  const group = document.createElement("dt");
  const amount = document.createElement("dd");
  group.textContent = count === 1n ? "1 person" : integers.format(count) + " people";
  amount.textContent = dollars(cents) + (count === 1n ? "" : " each");
  row.append(group, amount);
  shares.append(row);
}

function update() {
  const billCents = hundredths(bill.value);
  const tipRate = hundredths(tip.value);
  const count = /^\d+$/.test(people.value.trim()) ? BigInt(people.value.trim()) : 0n;
  const errors = [
    [bill, billCents === null, "Enter a bill amount of $0 or more, with up to two decimal places."],
    [tip, tipRate === null, "Enter a tip percentage of 0 or more, with up to two decimal places."],
    [people, count < 1n, "Enter a whole number of people, at least 1."]
  ];
  for (const [field, invalid] of errors) field.setAttribute("aria-invalid", String(invalid));
  for (const button of presets) {
    button.setAttribute("aria-pressed", String(tipRate === BigInt(button.dataset.tip) * 100n));
  }
  const issue = errors.find(([, invalid]) => invalid);
  message.hidden = !issue;
  result.hidden = Boolean(issue);
  if (issue) {
    message.textContent = issue[2];
    return;
  }

  const tipCents = (billCents * tipRate + 5000n) / 10000n;
  const total = billCents + tipCents;
  const baseShare = total / count;
  const extraPennies = total % count;
  document.querySelector("#total").textContent = dollars(total);
  document.querySelector("#tip-total").textContent = "Includes " + dollars(tipCents) + " in tip";
  shares.replaceChildren();
  if (extraPennies > 0n) addShare(extraPennies, baseShare + 1n);
  addShare(count - extraPennies, baseShare);
}

for (const field of [bill, tip, people]) field.addEventListener("input", update);
for (const button of presets) {
  button.addEventListener("click", () => {
    tip.value = button.dataset.tip;
    update();
  });
}
update();
