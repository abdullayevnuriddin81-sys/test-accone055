// Tax rates for Uzbekistan (2025)
const TAX_RATES = {
    CORPORATE_INCOME_TAX_GENERAL: 0.15,    // 15% for general regime
    CORPORATE_INCOME_TAX_SIMPLIFIED: 0.07,  // 7% for SME simplified regime
    VAT: 0.12,                              // 12% VAT
    SOCIAL_TAX: 0.12,                       // 12% social tax
    PROPERTY_TAX: 0.02                      // 2% property tax (approximate)
};

// Format number with thousand separators
function formatNumber(num) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(num));
}

// Toggle tax system between general and simplified
function toggleTaxSystem() {
    const checkbox = document.getElementById('isSimplifiedTax');
    const resultsSection = document.getElementById('results');

    // If results are visible, recalculate
    if (resultsSection.style.display === 'block') {
        calculateTaxes();
    }
}

// Main calculation function
function calculateTaxes() {
    // Get input values
    const revenue = parseFloat(document.getElementById('revenue').value) || 0;
    const expenses = parseFloat(document.getElementById('expenses').value) || 0;
    const employees = parseInt(document.getElementById('employees').value) || 0;
    const avgSalary = parseFloat(document.getElementById('avgSalary').value) || 0;
    const propertyValue = parseFloat(document.getElementById('propertyValue').value) || 0;
    const isSimplified = document.getElementById('isSimplifiedTax').checked;

    // Validate inputs
    if (revenue <= 0) {
        alert('Пожалуйста, введите годовой доход');
        return;
    }

    // Check if simplified tax regime is applicable
    const SIMPLIFIED_TAX_THRESHOLD = 1000000000; // 1 billion sum
    if (isSimplified && revenue >= SIMPLIFIED_TAX_THRESHOLD) {
        alert('Упрощенная система налогообложения доступна только для компаний с оборотом менее 1 млрд сум');
        return;
    }

    // Calculate profit
    const profit = revenue - expenses;

    // Calculate taxes
    let incomeTax = 0;
    let vat = 0;
    let socialTax = 0;
    let propertyTax = 0;

    if (isSimplified) {
        // Simplified regime: 7% on revenue (replaces CIT and VAT)
        incomeTax = revenue * TAX_RATES.CORPORATE_INCOME_TAX_SIMPLIFIED;
        vat = 0; // VAT is replaced by simplified tax

        // Update label for simplified regime
        document.querySelector('#incomeTax').previousElementSibling.textContent =
            'Единый налог (7% от оборота):';
        document.querySelector('#vat').previousElementSibling.textContent =
            'НДС (включен в единый налог):';
    } else {
        // General regime
        if (profit > 0) {
            incomeTax = profit * TAX_RATES.CORPORATE_INCOME_TAX_GENERAL;
        }
        vat = revenue * TAX_RATES.VAT;

        // Update labels for general regime
        document.querySelector('#incomeTax').previousElementSibling.textContent =
            'Налог на прибыль (15%):';
        document.querySelector('#vat').previousElementSibling.textContent =
            'НДС (12%):';
    }

    // Social tax (on payroll)
    const annualPayroll = employees * avgSalary * 12;
    socialTax = annualPayroll * TAX_RATES.SOCIAL_TAX;

    // Property tax
    propertyTax = propertyValue * TAX_RATES.PROPERTY_TAX;

    // Total taxes
    const totalTax = incomeTax + vat + socialTax + propertyTax;

    // Net profit (revenue - expenses - taxes)
    const netProfit = profit - incomeTax - vat - socialTax - propertyTax;

    // Display results
    displayResults(incomeTax, vat, socialTax, propertyTax, totalTax, netProfit);
}

// Display calculation results
function displayResults(incomeTax, vat, socialTax, propertyTax, totalTax, netProfit) {
    // Update values
    document.getElementById('incomeTax').textContent = formatNumber(incomeTax) + ' сум';
    document.getElementById('vat').textContent = formatNumber(vat) + ' сум';
    document.getElementById('socialTax').textContent = formatNumber(socialTax) + ' сум';
    document.getElementById('propertyTax').textContent = formatNumber(propertyTax) + ' сум';
    document.getElementById('totalTax').textContent = formatNumber(totalTax) + ' сум';
    document.getElementById('netProfit').textContent = formatNumber(netProfit) + ' сум';

    // Change net profit color based on value
    const netProfitElement = document.querySelector('.net-profit');
    if (netProfit < 0) {
        netProfitElement.style.background = '#ef4444';
    } else {
        netProfitElement.style.background = '#10b981';
    }

    // Show results section with animation
    const resultsSection = document.getElementById('results');
    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Add input event listeners for real-time validation
document.addEventListener('DOMContentLoaded', function() {
    const inputs = document.querySelectorAll('input[type="number"]');

    inputs.forEach(input => {
        input.addEventListener('input', function() {
            // Prevent negative values
            if (this.value < 0) {
                this.value = 0;
            }
        });

        // Calculate on Enter key
        input.addEventListener('keypress', function(event) {
            if (event.key === 'Enter') {
                calculateTaxes();
            }
        });
    });
});
