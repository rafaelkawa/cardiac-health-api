const { HealthRecord } = require('../models');
const { Op } = require('sequelize');

const avg = (arr) => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
const safeRound = (val, decimals = 1) => val !== null ? parseFloat(val.toFixed(decimals)) : null;

const classifyBP = (sys, dia) => {
  if (!sys || !dia) return 'Sem dados';
  if (sys < 120 && dia < 80)  return 'Normal';
  if (sys < 130 && dia < 80)  return 'Elevada';
  if (sys < 140 || dia < 90)  return 'Hipertensão estágio 1';
  return 'Hipertensão estágio 2';
};

const classifyHR = (bpm) => {
  if (!bpm) return 'Sem dados';
  if (bpm < 60)  return 'Bradicardia';
  if (bpm <= 100) return 'Normal';
  return 'Taquicardia';
};

const classifyO2 = (spo2) => {
  if (!spo2) return 'Sem dados';
  if (spo2 >= 95) return 'Normal';
  if (spo2 >= 90) return 'Hipóxia leve';
  return 'Hipóxia grave';
};

const getSummary = async (userId, days = 30) => {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const records = await HealthRecord.findAll({
    where: { userId, recordedAt: { [Op.gte]: since } },
    order: [['recordedAt', 'ASC']],
  });

  if (!records.length) return { message: 'Nenhum registro no período', records: [] };

  const hrValues   = records.map(r => r.heartRate).filter(Boolean);
  const sysValues  = records.map(r => r.bloodPressureSys).filter(Boolean);
  const diaValues  = records.map(r => r.bloodPressureDia).filter(Boolean);
  const spo2Values = records.map(r => r.oxygenLevel).filter(Boolean);
  const wValues    = records.map(r => r.weight).filter(Boolean);

  const avgSys = safeRound(avg(sysValues));
  const avgDia = safeRound(avg(diaValues));
  const avgHR  = safeRound(avg(hrValues));
  const avgO2  = safeRound(avg(spo2Values));
  const avgW   = safeRound(avg(wValues));

  const symptomsCount = {
    shortnessOfBreath: records.filter(r => r.shortnessOfBreath).length,
    chestPain:         records.filter(r => r.chestPain).length,
    dizziness:         records.filter(r => r.dizziness).length,
  };

  const risks = [];
  if (avgSys && avgSys >= 140) risks.push('Pressão arterial elevada — consulte um médico');
  if (avgHR  && avgHR > 100)   risks.push('Frequência cardíaca média acima do normal');
  if (avgO2  && avgO2 < 95)    risks.push('Oxigenação média abaixo de 95% — atenção necessária');
  if (symptomsCount.chestPain > 2) risks.push('Dor no peito frequente — busque avaliação médica');

  return {
    period: `${days} dias`,
    totalRecords: records.length,
    averages: {
      bloodPressure: avgSys && avgDia ? `${avgSys}/${avgDia} mmHg` : null,
      heartRate:     avgHR  ? `${avgHR} bpm`  : null,
      oxygenLevel:   avgO2  ? `${avgO2}%`     : null,
      weight:        avgW   ? `${avgW} kg`    : null,
    },
    classification: {
      bloodPressure: classifyBP(avgSys, avgDia),
      heartRate:     classifyHR(avgHR),
      oxygenLevel:   classifyO2(avgO2),
    },
    symptomsCount,
    risks,
    timeline: records.map(r => ({
      id:             r.id,
      date:           r.recordedAt,
      heartRate:      r.heartRate,
      bloodPressure:  r.bloodPressureSys ? `${r.bloodPressureSys}/${r.bloodPressureDia}` : null,
      oxygenLevel:    r.oxygenLevel,
      weight:         r.weight,
      symptoms: {
        shortnessOfBreath: r.shortnessOfBreath,
        chestPain:         r.chestPain,
        dizziness:         r.dizziness,
      },
    })),
  };
};

const getChartData = async (userId, metric, days = 30) => {
  const validMetrics = ['heartRate', 'bloodPressureSys', 'bloodPressureDia', 'oxygenLevel', 'weight'];
  if (!validMetrics.includes(metric)) throw new Error(`Métrica inválida. Use: ${validMetrics.join(', ')}`);

  const since = new Date();
  since.setDate(since.getDate() - days);

  const records = await HealthRecord.findAll({
    where: { userId, recordedAt: { [Op.gte]: since }, [metric]: { [Op.not]: null } },
    order: [['recordedAt', 'ASC']],
    attributes: ['recordedAt', metric],
  });

  return {
    metric,
    days,
    data: records.map(r => ({ date: r.recordedAt, value: r[metric] })),
  };
};

module.exports = { getSummary, getChartData };
