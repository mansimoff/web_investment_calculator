// startingCapital.js
// Расчёт необходимого стартового капитала

/**
 * Рассчитывает минимальный стартовый капитал для достижения цели.
 *
 * Использует бинарный поиск по полному симулятору FutureValue, чтобы
 * корректно учитывать период и реинвестирование дохода.
 *
 * @param {Object} params
 * @param {number} params.targetAmount - Целевая сумма
 * @param {number} params.years - Срок в годах
 * @param {number} params.annualRate - Годовая ставка в процентах
 * @param {number} params.contribution - Размер пополнения
 * @param {string} params.period - Период пополнений
 * @param {boolean} [params.reinvest=true] - Реинвестировать доход
 * @param {string} [params.reinvestPeriod='monthly'] - Период реинвестирования
 * @returns {Object} { startCapital, finalBalance, totalContributions, totalInterest }
 */
function calculateStartingCapital(params) {
    const {
        targetAmount,
        years,
        annualRate,
        contribution,
        period,
        reinvest = true,
        reinvestPeriod = 'monthly'
    } = params;

    const base = { years, annualRate, contribution, period, reinvest, reinvestPeriod };
    const valueOf = (startCapital) =>
        window.FutureValue.calculate({ ...base, startCapital }).finalBalance;

    // Если одних пополнений достаточно
    const noStart = window.FutureValue.calculate({ ...base, startCapital: 0 });
    if (noStart.finalBalance >= targetAmount) {
        return {
            startCapital: 0,
            finalBalance: noStart.finalBalance,
            totalContributions: noStart.totalContributions,
            totalInterest: noStart.totalInterest
        };
    }

    // Верхняя граница: стартовый капитал не превышает целевую сумму
    let high = Math.max(targetAmount, 1);
    let guard = 0;
    while (valueOf(high) < targetAmount && guard < 60) {
        high *= 2;
        guard++;
    }

    // Бинарный поиск
    let low = 0;
    for (let i = 0; i < 100; i++) {
        const mid = (low + high) / 2;
        if (valueOf(mid) >= targetAmount) {
            high = mid;
        } else {
            low = mid;
        }
    }

    const startCapital = window.FinMath.round(high, 2);
    const verifyResult = window.FutureValue.calculate({ ...base, startCapital });

    return {
        startCapital,
        finalBalance: verifyResult.finalBalance,
        totalContributions: verifyResult.totalContributions,
        totalInterest: verifyResult.totalInterest
    };
}

window.StartingCapital = { calculate: calculateStartingCapital };