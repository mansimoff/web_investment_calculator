// targetYears.js
// Расчёт срока достижения финансовой цели

/**
 * Рассчитывает, сколько лет потребуется для достижения целевой суммы.
 *
 * Метод: бинарный поиск по числу месяцев с использованием полного
 * симулятора FutureValue (учитывает период и реинвестирование дохода).
 *
 * @param {Object} params
 * @param {number} params.targetAmount - Целевая сумма
 * @param {number} params.startCapital - Стартовый капитал
 * @param {number} params.annualRate - Годовая ставка в процентах
 * @param {number} params.contribution - Размер пополнения
 * @param {string} params.period - Период пополнений
 * @param {boolean} [params.reinvest=true] - Реинвестировать доход
 * @param {string} [params.reinvestPeriod='monthly'] - Период реинвестирования
 * @returns {Object} { years, months, finalBalance, totalContributions, totalInterest }
 */
function calculateTargetYears(params) {
    const {
        targetAmount,
        startCapital,
        annualRate,
        contribution,
        period,
        reinvest = true,
        reinvestPeriod = 'monthly'
    } = params;

    const maxMonths = 1200; // 100 лет максимум

    const valueAt = (months) => window.FutureValue.calculate({
        startCapital,
        years: months / 12,
        annualRate,
        contribution,
        period,
        reinvest,
        reinvestPeriod
    });

    // Если уже есть нужная сумма
    if (valueAt(0).finalBalance >= targetAmount) {
        const r = valueAt(0);
        return {
            years: 0,
            months: 0,
            totalMonths: 0,
            finalBalance: r.finalBalance,
            totalContributions: 0,
            totalInterest: 0,
            reached: true
        };
    }

    const reached = valueAt(maxMonths).finalBalance >= targetAmount;

    // Бинарный поиск минимального количества месяцев до достижения цели
    let low = 0;
    let high = maxMonths;
    while (low < high) {
        const mid = Math.floor((low + high) / 2);
        if (valueAt(mid).finalBalance >= targetAmount) {
            high = mid;
        } else {
            low = mid + 1;
        }
    }

    const totalMonths = low;
    const res = valueAt(totalMonths);
    const totalInterest = window.FinMath.round(
        res.finalBalance - startCapital - res.totalContributions, 2
    );

    return {
        years: Math.floor(totalMonths / 12),
        months: totalMonths % 12,
        totalMonths,
        finalBalance: res.finalBalance,
        totalContributions: res.totalContributions,
        totalInterest,
        reached
    };
}

window.TargetYears = { calculate: calculateTargetYears };