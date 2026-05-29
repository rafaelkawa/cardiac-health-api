const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('HealthRecord', {
    userId:             { type: DataTypes.INTEGER, allowNull: false },
    bloodPressureSys:   { type: DataTypes.INTEGER },   // sistólica (ex: 120)
    bloodPressureDia:   { type: DataTypes.INTEGER },   // diastólica (ex: 80)
    heartRate:          { type: DataTypes.INTEGER },   // bpm
    oxygenLevel:        { type: DataTypes.FLOAT },     // SpO2 %
    weight:             { type: DataTypes.FLOAT },     // kg
    shortnessOfBreath:  { type: DataTypes.BOOLEAN, defaultValue: false },
    chestPain:          { type: DataTypes.BOOLEAN, defaultValue: false },
    dizziness:          { type: DataTypes.BOOLEAN, defaultValue: false },
    notes:              { type: DataTypes.TEXT },
    recordedAt:         { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  });
};
