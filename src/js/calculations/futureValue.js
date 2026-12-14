// futureValue.js
// Расчёт будущей стоимости (конечной суммы) с поддержкой реинвестирования

/**
 * Рассчитывает конечную сумму инвестиций с учётом реинвестирования дохода.
 *
 * Модель:
 *   - Годовая ставка трактуется как номинальная и распределяется по периодам
 *     реинвестирования: ratePerPeriod = annualRate / periodsPerYear.
 *   - Если реинвестирование включено, доход начисляется в конце каждого периода
 *     капитализации и прибавляется к капиталу (сложный процент). Чем чаще
 *     период — тем выше итоговая сумма.
 *   - Если реинвестирование выключено, доход начисляется помесячно, но НЕ
 *     прибавляется к капиталу (простой процент). Итоговая сумма = капитал + доход.
 *
 * @param {Object} params
 * @param {number} params.startCapital - Стартовый капитал
 * @param {number} params.years - Срок в годах (допускается дробное значение)
 * @param {number} params.annualRate - Годовая ставка в процентах
 * @param {number} params.contribution - Размер пополнения
 * @param {string} params.period - Период пополнений ('monthly', 'quarterly', 'annually')
 * @param {boolean} [params.reinvest=true] - Реинвестировать доход
 * @param {string} [params.reinvestPeriod='monthly'] - Период реинвестирования
 *        ('daily', 'monthly', 'quarterly', 'semiannual', 'annually')
 * @returns {Object} Результаты расчёта
 */
function calculateFutureValue(params) {
    const {
        startCapital,
        years,
        annualRate,
        contribution,
        period,
        reinvest = true,
        reinvestPeriod = 'monthly'
    } = params;

    // 1. Общее количество месяцев
    const totalMonths = Math.round(years * 12);

    // 2. Шаг пополнений в месяцах
    const stepMonths = window.FinMath.periodToMonths(period);

    // 3. Параметры капитализации
    const annualDecimal = annualRate / 100;
    const periodsPerYear = window.FinMath.reinvestPeriodToPeriodsPerYear(reinvestPeriod);
    const monthsPerPeriod = 12 / periodsPerYear;       // для daily < 1
    const periodRate = annualDecimal / periodsPerYear; // номинальная ставка за период

    // Эквивалентный месячный множитель для ежедневной капитализации
    const dailyMonthlyFactor = Math.pow(1 + periodRate, periodsPerYear / 12);

    // 4. Помесячное моделирование
    let balance = startCapital;       // капитал (вложено + реинвестированный доход)
    let totalContributions = 0;
    let interestEarned = 0;           // начисленный доход (реинвестированный или выплаченный)

    // Данные для графика (сохраняем ключевые точки)
    const yearlyData = [];
    yearlyData.push({
        month: 0,
        year: 0,
        balance: balance,
        totalContributions: 0,
        totalInterest: 0
    });

    for (let month = 1; month <= totalMonths; month++) {
        if (reinvest) {
            if (monthsPerPeriod >= 1) {
                // Дискретная капитализация на границах периодов
                if (month % Math.round(monthsPerPeriod) === 0) {
                    const interest = balance * periodRate;
                    balance += interest;
                    interestEarned += interest;
                }
            } else {
                // Ежедневная капитализация — помесячная аппроксимация
                const interest = balance * (dailyMonthlyFactor - 1);
                balance += interest;
                interestEarned += interest;
            }
        } else {
            // Без реинвестирования: простой процент, доход не прибавляется к капиталу
            const interest = balance * (annualDecimal / 12);
            interestEarned += interest;
        }

        // Добавляем пополнение, если месяц подходящий
        if (month % stepMonths === 0) {
            balance += contribution;
            totalContributions += contribution;
        }

        balance = window.FinMath.round(balance);

        // Сохраняем данные каждый год (12-й, 24-й месяц и т.д.)
        if (month % 12 === 0) {
            const year = month / 12;
            // Полная стоимость капитала на текущий момент
            const totalValue = reinvest ? balance : balance + interestEarned;
            yearlyData.push({
                month,
                year,
                balance: window.FinMath.round(totalValue, 2),
                totalContributions: window.FinMath.round(totalContributions, 2),
                totalInterest: window.FinMath.round(interestEarned, 2)
            });
        }
    }

    // 5. Итоговые расчёты
    const totalValue = reinvest ? balance : balance + interestEarned;
    const finalBalance = window.FinMath.round(totalValue, 2);
    const totalInterest = window.FinMath.round(interestEarned, 2);

    return {
        finalBalance,
        startCapital,
        totalContributions: window.FinMath.round(totalContributions, 2),
        totalInterest,
        annualRate,
        years,
        totalMonths,
        period,
        contribution,
        reinvest,
        reinvestPeriod,
        periodsPerYear,
        yearlyData // для графика — данные по годам
    };
}

window.FutureValue = { calculate: calculateFutureValue };
