'use strict';


const path = require('path');


module.exports = {
	clearMocks: true,
	coverageDirectory: 'coverage',
	coveragePathIgnorePatterns: [
		'/node_modules/',
	],
	moduleDirectories: [
		path.resolve(__dirname, 'node_modules'),
		path.resolve(__dirname, 'src'),
	],
	moduleFileExtensions: [
		'js',
		'ts',
	],
	roots: [
		path.resolve(__dirname, '.'),
	],
	setupFiles: [
		"jest-webextension-mock",
		path.resolve(__dirname, 'tests/setup.js'),
	],
	testEnvironment: 'jsdom',
	testMatch: [
		'**/?(*.)+(spec|test).ts',
	],
	testPathIgnorePatterns: [
		'node_modules/',
	],
	transform: {
		'^.+\\.ts$': [
			'ts-jest', {
				tsconfig: {
					...require('./tsconfig.json').compilerOptions,
					lib: ['es2017', 'DOM'],
					ignoreDeprecations: '6.0',
					types: ['jest', 'node'],
				},
			}
		],
	},
	preset: 'ts-jest',
};
