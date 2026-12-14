// contribution.js
// Расчёт необходимого размера регулярных пополнений

/**
 * Рассчитывает размер пополнения для достижения целевой суммы.
 *
 * Использует бинарный поиск по полному симулятору FutureValue, чтобы
 * корректно учитывать период и реинвестирование дохода.
 *
 * @param {Object} params
 * @param {number} params.targetAmount - Целевая сумма
 * @param {number} params.startCapital - Стартовый капитал
 * @param {number} params.years - Срок в годах
 * @param {number} params.annualRate - Годовая ставка в процентах
 * @param {string} params.period - Период пополнений
 * @param {boolean} [params.reinvest=true] - Реинвестировать доход
 * @param {string} [params.reinvestPeriod='monthly'] - Период реинвестирования
 * @returns {Object} { contribution, finalBalance, totalContributions, totalInterest }
 */
function calculateContribution(params) {
    const {
        targetAmount,
        startCapital,
        years,
        annualRate,
        period,
        reinvest = true,
        reinvestPeriod = 'monthly'
    } = params;

    const base = { startCapital, years, annualRate, period, reinvest, reinvestPeriod };
    const valueOf = (contribution) =>
        window.FutureValue.calculate({ ...base, contribution }).finalBalance;

    // Если даже без пополнений цель достигается
    const noContribution = window.FutureValue.calculate({ ...base, contribution: 0 });
    if (noContribution.finalBalance >= targetAmount) {
        return {
            contribution: 0,
            period,
            finalBalance: noContribution.finalBalance,
            totalContributions: 0,
            totalInterest: noContribution.totalInterest
        };
    }

    // Верхняя граница: заведомо достаточное пополнение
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

    const contribution = window.FinMath.round(high, 2);
    const verifyResult = window.FutureValue.calculate({ ...base, contribution });

    return {
        contribution,
        period,
        finalBalance: verifyResult.finalBalance,
        totalContributions: verifyResult.totalContributions,
        totalInterest: verifyResult.totalInterest
    };
}

window.Contribution = { calculate: calculateContribution };