const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('User', {
    name:      { type: DataTypes.STRING, allowNull: false },
    lastName:  { type: DataTypes.STRING, allowNull: false },
    email:     { type: DataTypes.STRING, allowNull: false, unique: true, validate: { isEmail: true } },
    phone:     { type: DataTypes.STRING },
    password:  { type: DataTypes.STRING, allowNull: false },
    birthDate: { type: DataTypes.DATEONLY },
    gender:    { type: DataTypes.ENUM('M', 'F', 'Outro') },
    country:   { type: DataTypes.STRING },
  });
};
