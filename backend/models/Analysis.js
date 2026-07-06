const { DataTypes } = require("sequelize");
const { sequelize } = require("../config/db");
const User = require("./User");

const Analysis = sequelize.define(
  "Analysis",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    resumeFileName: {
      type: DataTypes.STRING,
      allowNull: false
    },
    jobTitle: {
      type: DataTypes.STRING,
      defaultValue: "Untitled Job"
    },
    jobDescription: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    matchScore: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    // MySQL JSON columns store arrays/objects directly - Sequelize handles the
    // JSON.stringify / JSON.parse conversion for us automatically.
    matchedSkills: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    missingSkills: {
      type: DataTypes.JSON,
      defaultValue: []
    },
    suggestions: {
      type: DataTypes.JSON,
      defaultValue: []
    }
  },
  {
    tableName: "analyses",
    timestamps: true
  }
);

// One User has many Analyses; each Analysis belongs to one User
User.hasMany(Analysis, { foreignKey: "userId", onDelete: "CASCADE" });
Analysis.belongsTo(User, { foreignKey: "userId" });

module.exports = Analysis;
