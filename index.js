"use strict";

const STORAGE_KEY = "kakeibo.entries";
const form = document.querySelector("form");
const dateInput = document.querySelector("#entry-date");
const itemInput = document.querySelector("#entry-item");
const typeInput = document.querySelector("#entry-type");
const amountInput = document.querySelector("#entry-amount");
const totalOutput = document.querySelector("output");
const tableBody = document.querySelector("tbody");
const message = document.querySelector("#app-message");

let entries = null;

function isEntry(value) {
  return (
    value !== null &&
    typeof value === "object" &&
    typeof value.date === "string" &&
    typeof value.item === "string" &&
    (value.type === "income" || value.type === "expense") &&
    Number.isSafeInteger(value.amount) &&
    value.amount > 0
  );
}

function showMessage(text) {
  message.textContent = text;
}

function formatYen(amount) {
  return `${amount.toLocaleString("ja-JP")}円`;
}

function render() {
  tableBody.replaceChildren();

  if (entries.length === 0) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.colSpan = 4;
    cell.textContent = "登録されたデータはありません。";
    row.append(cell);
    tableBody.append(row);
  } else {
    for (const entry of entries) {
      const row = document.createElement("tr");
      const dateCell = document.createElement("td");
      const itemCell = document.createElement("td");
      const typeCell = document.createElement("td");
      const amountCell = document.createElement("td");

      dateCell.textContent = entry.date;
      itemCell.textContent = entry.item;
      typeCell.textContent = entry.type === "income" ? "収入" : "支出";
      amountCell.textContent = formatYen(entry.amount);

      row.append(dateCell, itemCell, typeCell, amountCell);
      tableBody.append(row);
    }
  }

  const total = entries.reduce(
    (sum, entry) =>
      sum + (entry.type === "income" ? entry.amount : -entry.amount),
    0
  );
  totalOutput.textContent = formatYen(total);
}

function loadEntries() {
  const savedEntries = localStorage.getItem(STORAGE_KEY);

  if (savedEntries === null) {
    entries = [];
    render();
    return;
  }

  const parsedEntries = JSON.parse(savedEntries);
  if (!Array.isArray(parsedEntries) || !parsedEntries.every(isEntry)) {
    throw new Error("保存データの形式が正しくありません。");
  }

  entries = parsedEntries;
  render();
}

try {
  loadEntries();
} catch (error) {
  console.error("家計簿データを読み込めませんでした。", error);
  showMessage("保存データを読み込めませんでした。データは変更されていません。");
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  if (entries === null) {
    showMessage("保存データを読み込めないため、追加できません。");
    return;
  }

  if (!form.reportValidity()) {
    return;
  }

  const amount = Number(amountInput.value);
  const item = itemInput.value.trim();

  if (item.length === 0 || !Number.isSafeInteger(amount) || amount <= 0) {
    showMessage("品目と正しい金額を入力してください。");
    return;
  }

  const newEntry = {
    date: dateInput.value,
    item,
    type: typeInput.value,
    amount,
  };
  const updatedEntries = [...entries, newEntry];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedEntries));
  } catch (error) {
    console.error("家計簿データを保存できませんでした。", error);
    showMessage("データを保存できませんでした。入力内容を確認して再度お試しください。");
    return;
  }

  entries = updatedEntries;
  render();
  form.reset();
  showMessage("データを追加しました。");
});
