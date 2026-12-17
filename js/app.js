
//finder formularen i HTML
const form = document.querySelector("#transaction-form");

//finder listen, hvor transaktionerne skal vises
const transactionList = document.querySelector("#transaction-list");

//finder kategori-feltet
const categorySelect = document.querySelector("#category");

//finder felterne til at oprette nye kategorier
const newCategoryInput = document.querySelector("#new-category");
const addCategoryButton = document.querySelector("#add-category");

//navnene på lagre i browseren
const storageName = "spendieTransactions";
const categoryStorageName = "spendieCategories";

//henter tidligere gemte transaktioner og kategorier
let transactions = JSON.parse(localStorage.getItem(storageName)) || [];
let customCategories = JSON.parse(localStorage.getItem(categoryStorageName)) || [];

//Beregn dashboard tal
function updateDashboard() {


    //find alle nuvæerende transaktioner
    const actualTransactions = transactions.filter(transaction => transaction.status === "actual");

    //beregn indtægter
    const income = actualTransactions
        .filter(transaction => transaction.type === "income")
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

//beregn udgifter
    const expenses = actualTransactions
        .filter(transaction => transaction.type === "expense")
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);
        
    //beregn saldo
    const balance = income - expenses;

    //beregn procentdel af indtægter brugt
    let percentage = 0;

    if (income > 0) {
        percentage = (expenses / income) * 100;
    }

    //vis procent på dashboardet
    document.querySelector("#percentage-spent").textContent = Math.round(percentage) + "%";

    //opdater dashboard
    document.querySelector("#total-income").textContent = income.toLocaleString("da-DK") + " kr.";
    document.querySelector("#total-expenses").textContent = expenses.toLocaleString("da-DK") + " kr.";
    document.querySelector("#total-balance").textContent = balance.toLocaleString("da-DK") + " kr.";

}

// Funktionen viser månedens udgifter fordelt på kategorier
function renderSpendingOverview() {

    //find elementerne i HTML
    const spendingTotal = document.querySelector("#spending-total");
    const categoryList = document.querySelector("#category-list");
    const donutChart = document.querySelector(".donut-chart");

    //find månedens faktiske udgifter
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();

    const monthlyExpenses = transactions.filter(function (transaction) {
        const transactionDate = new Date(transaction.date + "T00:00:00");

        return transaction.type === "expense" &&
            transaction.status === "actual" &&
            transactionDate.getMonth() === currentMonth &&
            transactionDate.getFullYear() === currentYear;
    });

    //beregn alle udgifter tilsammen
    const total = monthlyExpenses.reduce(function (sum, transaction) {
        return sum + Number(transaction.amount);
    }, 0);

    //vis det samlede beløb
    spendingTotal.textContent = total.toLocaleString("da-DK") + " kr.";

    //ryd den gamle kategoriliste
    categoryList.innerHTML = "";

    //hvis der ikke er udgifter endnu
    if (total === 0) {
        categoryList.textContent = "Ingen udgifter denne måned endnu 💗";
        donutChart.style.background = "#FCEEF4";
        return;
    }

    //saml udgifterne efter kategori
    const categoryTotals = {};

    monthlyExpenses.forEach(function (transaction) {

        const category = transaction.category;

        if (!categoryTotals[category]) {
            categoryTotals[category] = 0;
        }

        categoryTotals[category] += Number(transaction.amount);
    });

    // farver til diagrammet
    const colors = ["#D95F91", "#E8B85C", "#8CAAB5", "#795638", "#B58AC8"];

    // oppret kategorierne på hjemmesiden
    let gradientParts = [];
    let currentPercentage = 0;

    Object.entries(categoryTotals).forEach(function ([category, amount], index) {

        // beregn kategoriens procentdel
        const percentage = (amount / total) * 100;

        //find farve til kategorien
        const color = colors[index % colors.length];

        //opret en række
        const row = document.createElement("div");
        row.classList.add("category-row");

        const name = document.createElement("span");
        const percent = document.createElement("span");
        const value = document.createElement("strong");

        name.textContent = category;
        percent.textContent = Math.round(percentage) + "%";
        value.textContent = amount.toLocaleString("da-DK") + " kr.";

        //tilføj rækken til listen
        row.append(name, percent, value);
        categoryList.appendChild(row);

        //beregn diagrammets farvefordeling
        const nextPercentage = currentPercentage + percentage;

        gradientParts.push(
            `${color} ${currentPercentage}% ${nextPercentage}%`
        );

        currentPercentage = nextPercentage;
    });

    //opdater cirkeldiagrammet
    donutChart.style.background =
        `conic-gradient(${gradientParts.join(", ")})`;
}

// FUNCTION: renderMonthlySpending
// Funktionen viser udgifterne for de seneste 6 måneder
function renderMonthlySpending() {

    // Find grafen i HTML
    const monthlyBars = document.querySelector("#monthly-bars");

    // Ryd den gamle graf
    monthlyBars.innerHTML = "";

    // Find dagens dato
    const today = new Date();

    // Gem månedernes navne
    const months = [
        "Jan", "Feb", "Mar", "Apr", "May", "Jun",
        "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
    ];

    // Opret en liste med de seneste 6 måneder
    const monthlyData = [];

    for (let i = 5; i >= 0; i--) {

        const date = new Date(
            today.getFullYear(),
            today.getMonth() - i,
            1
        );

        // Find månedens faktiske udgifter
        const expenses = transactions
            .filter(function (transaction) {
                const transactionDate = new Date(
                    transaction.date + "T00:00:00"
                );

                return transaction.type === "expense" &&
                    transaction.status === "actual" &&
                    transactionDate.getMonth() === date.getMonth() &&
                    transactionDate.getFullYear() === date.getFullYear();
            })
            .reduce(function (sum, transaction) {
                return sum + Number(transaction.amount);
            }, 0);

        monthlyData.push({
            month: months[date.getMonth()],
            amount: expenses
        });
    }

    // Find den højeste udgift, så søjlerne får den rigtige højde
    const highestAmount = Math.max(
        ...monthlyData.map(item => item.amount),
        1
    );

    // Opret søjlerne
    monthlyData.forEach(function (item) {

        const barItem = document.createElement("div");
        barItem.classList.add("monthly-bar-item");

        const bar = document.createElement("div");
        bar.classList.add("monthly-bar-fill");

        // Beregn søjlens højde i procent
        const height = (item.amount / highestAmount) * 100;
        bar.style.height = height + "%";

        // Vis beløbet, når man holder musen over søjlen
        bar.title = item.amount.toLocaleString("da-DK") + " kr.";

        const label = document.createElement("span");
        label.textContent = item.month;

        barItem.append(bar, label);
        monthlyBars.appendChild(barItem);
    });
}

//tjek om de planlagte udgifter er større end indtægter
function checkPlannedBudget() {

    // find alle planlagte transaktioner
    const plannedTransactions = transactions.filter(transaction => transaction.status === "actual" || transaction.status === "planned");

    // beregn planlagte indtægter
    const plannedIncome = plannedTransactions
        .filter(transaction => transaction.type === "income")
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

    // beregn planlagte udgifter
    const plannedExpenses = plannedTransactions
        .filter(transaction => transaction.type === "expense")
        .reduce((sum, transaction) => sum + Number(transaction.amount), 0);

    //find advarslen i HTML
    const warning = document.querySelector("#budget-warning");

    // vis kun advarslen hvis udgifter er større end indtægter
    warning.hidden = !(plannedExpenses > plannedIncome);
}


// CLASS: Transaction
// Klassen fungerer som en skabelon for en transaktion
class Transaction {

    constructor(type, status, description, amount, category, date, recurring) {

        this.type = type;
        this.status = status;
        this.description = description;
        this.amount = Number(amount);
        this.category = category;
        this.date = date;
        this.recurring = recurring;
        this.id = Date.now();

    }

}


// FUNCTION: addNextRecurringTransactions
//opretter næste måneds betaling for faste transaktioner
function addNextRecurringTransactions() {

    //fFind dagens dato
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Find alle faste transaktioner
    const recurringTransactions = transactions.filter(function (transaction) {
        return transaction.recurring && transaction.date;
    });

    recurringTransactions.forEach(function (transaction) {

        // lav transaktionens dato om til et dato-objekt
        const transactionDate = new Date(transaction.date + "T00:00:00");

        // spring over, hvis datoen endnu ikke er nået
        if (Number.isNaN(transactionDate.getTime()) || transactionDate > today) {
            return;
        }

        //beregn næste måned
        const nextDate = new Date(transactionDate);
        const originalDay = transactionDate.getDate();

        nextDate.setDate(1);
        nextDate.setMonth(nextDate.getMonth() + 1);

        // sørg for at datoen også virker i måneder med færre dage
        const lastDay = new Date(
            nextDate.getFullYear(),
            nextDate.getMonth() + 1,
            0
        ).getDate();

        nextDate.setDate(Math.min(originalDay, lastDay));

        // Lav datoen om til YYYY-MM-DD
        const year = nextDate.getFullYear();
        const month = String(nextDate.getMonth() + 1).padStart(2, "0");
        const day = String(nextDate.getDate()).padStart(2, "0");

        const nextDateString = `${year}-${month}-${day}`;

        // Undgå at oprette den samme betaling flere gange
        const alreadyExists = transactions.some(function (item) {
            return item.recurringFromId === transaction.id &&
                item.date === nextDateString;
        });

        if (!alreadyExists) {

            // Opret næste måneds betaling
            const nextTransaction = new Transaction(
                transaction.type,
                "planned",
                transaction.description,
                transaction.amount,
                transaction.category,
                nextDateString,
                true
            );

            // Gem hvilken betaling den kommer fra
            nextTransaction.recurringFromId = transaction.id;
            transactions.push(nextTransaction);
        }

    });



    // Gem de nye transaktioner
    saveTransactions();
    renderTransactions();
    updateDashboard();
}

// FUNKTION:: saveTransactions gemmer transaktionerne i LocalStorage
function saveTransactions() {
        localStorage.setItem(
        storageName, 
        JSON.stringify(transactions));

}


// FUNCTION: saveCategories
// Funktionen gemmer brugerens egne kategorier
function saveCategories() {

    localStorage.setItem(categoryStorageName, JSON.stringify(customCategories));

}


// FUNCTION: addCategoryToSelect
// Funktionen tilføjer en kategori til dropdown-menuen
function addCategoryToSelect(category) {

    const option = document.createElement("option");

    option.value = category;
    option.textContent = category;

    categorySelect.appendChild(option);

}


// FUNCTION: loadCategories
// Funktionen henter brugerens egne kategorier
function loadCategories() {

    customCategories.forEach(function (category) {
        addCategoryToSelect(category);
    });

}


// EVENT: Når brugeren opretter en ny kategori
addCategoryButton.addEventListener("click", function () {

    // Vi henter navnet på den nye kategori
    const categoryName = newCategoryInput.value.trim();

    // Vi undersøger om feltet er tomt
    if (categoryName === "") {
        alert("Skriv et kategorinavn først.");
        return;
    }

    // Vi undersøger om kategorien allerede findes
    const existingCategories = Array.from(categorySelect.options);

    const categoryExists = existingCategories.some(function (option) {
        return option.value.toLowerCase() === categoryName.toLowerCase();
    });

    if (categoryExists) {
        alert("Kategorien findes allerede.");
        return;
    }

    // Vi gemmer den nye kategori i arrayet
    customCategories.push(categoryName);

    // Vi gemmer kategorierne i LocalStorage
    saveCategories();

    // Vi tilføjer kategorien til dropdown-menuen
    addCategoryToSelect(categoryName);

    // Vi vælger den nye kategori automatisk
    categorySelect.value = categoryName;

    // Vi tømmer tekstfeltet
    newCategoryInput.value = "";

});


// CLASS: Transaction
// Funktionen viser en transaktion på hjemmesiden
function displayTransaction(transaction) {

    const row = document.createElement("div");
    row.classList.add("activity-row");

    // Vi laver datoen om til dansk format
    const formattedDate = new Date(
        transaction.date + "T00:00:00"
    ).toLocaleDateString("da-DK");

    // Vi bestemmer om beløbet er en indtægt eller udgift
    let amountText;
    let amountClass;

    if (transaction.type === "income") {
        amountText = "+" + transaction.amount + " kr.";
        amountClass = "income";
    } else {
        amountText = "-" + transaction.amount + " kr.";
        amountClass = "expense";
    }

    // Vi opretter HTML-elementer til rækken
    const dateElement = document.createElement("span");
    const descriptionElement = document.createElement("span");
    const categoryElement = document.createElement("span");
    const statusElement = document.createElement("span");
    const amountElement = document.createElement("strong");
    const deleteButton = document.createElement("button");

    // Vi indsætter oplysningerne i elementerne
    dateElement.textContent = formattedDate;
    descriptionElement.textContent = transaction.description;
    categoryElement.textContent = transaction.category;
    amountElement.textContent = amountText;
    amountElement.classList.add(amountClass);

    // Vi viser om transaktionen er faktisk eller planlagt
    if (transaction.status === "planned") {
        statusElement.textContent = "Planlagt";
    } else {
        statusElement.textContent = "Faktisk";
    }

    // Vi viser om transaktionen gentages hver måned
    if (transaction.recurring) {
        statusElement.textContent += " · Fast hver måned";
    }

    // Slet-knappen
    deleteButton.textContent = "Slet";
    deleteButton.type = "button";

    deleteButton.addEventListener("click", function () {
        deleteTransaction(transaction.id);
    });

    // Vi tilføjer elementerne til rækken
    row.append(
        dateElement,
        descriptionElement,
        categoryElement,
        statusElement,
        amountElement,
        deleteButton
    );

    // Vi viser rækken på listen
    transactionList.appendChild(row);

}



// Funktion: sletter en transaktion
function deleteTransaction(id) {

    const index = transactions.findIndex(function (transaction) {
        return transaction.id === id;
    });

    if (index !== -1) {
        transactions.splice(index, 1);
    }

    saveTransactions();
    renderTransactions();
    checkPlannedBudget();
    updateDashboard();
    renderMonthlySpending();
    renderSpendingOverview();

}


// renderTransactions
// funktion er alle transaktionerne igen
function renderTransactions() {

    transactionList.innerHTML = `
        <div class="activity-row table-header">
            <span>Date</span>
            <span>Description</span>
            <span>Category</span>
            <span>Status</span>
            <span>Amount</span>
            <span></span>
        </div>
    `;

    transactions.forEach(function (transaction) {
        displayTransaction(transaction);
    });

}



// EVENT: Når formularen bliver sendt
form.addEventListener("submit", function (event) {
    event.preventDefault();//forhindrer siden at genindlæses
//henter værdier fra formularen
    const type = document.querySelector("#type").value;
    const status = document.querySelector("#status").value;
    const description = document.querySelector("#description").value;
    const amount = document.querySelector("#amount").value;
    const category = categorySelect.value;
    const date = document.querySelector("#date").value;
    const recurring = document.querySelector("#recurring").checked;

    const newTransaction = new Transaction(
        type, status, description, amount, category, date, recurring
    );
//tilføjer den nye transaktion til listen
    transactions.push(newTransaction);

//gemmer transaktionerne i LocalStorage og opdaterer visningen
    saveTransactions();
    renderTransactions();
    updateDashboard();
    renderMonthlySpending();
    renderSpendingOverview();

    // tjek det planlagte budget
    checkPlannedBudget();

    form.reset();
});





//vi henter kategorier og transaktioner, når siden åbnes
loadCategories();
//opret næste måneds faste betalinger
addNextRecurringTransactions();

renderTransactions();
updateDashboard();
renderMonthlySpending();
renderSpendingOverview();
checkPlannedBudget();

// BURGER MENU TIL MOBIL
const menuToggle = document.querySelector("#menu-toggle");
const sidebar = document.querySelector(".sidebar");

menuToggle.addEventListener("click", function () {

    sidebar.classList.toggle("menu-open");

    const menuIsOpen = sidebar.classList.contains("menu-open");

    menuToggle.setAttribute("aria-expanded", menuIsOpen);

    menuToggle.textContent = menuIsOpen ? "✕" : "☰";

});

// Luk menuen, når man vælger et punkt
document.querySelectorAll(".nav-link").forEach(function (link) {

    link.addEventListener("click", function () {
        sidebar.classList.remove("menu-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.textContent = "☰";
    });

});