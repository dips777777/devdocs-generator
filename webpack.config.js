const path = require('path');
const CopyPlugin = require('copy-webpack-plugin');

module.exports = {
    entry: {
        'background/service-worker': './src/background/service-worker.ts',
        'content/content-script': './src/content/content-script.ts',
        'popup/popup': './src/popup/popup.ts',
        'options/options': './src/options/options.ts'
    },
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: '[name].js',
        clean: true
    },
    module: {
        rules: [
            {
                test: /\.ts$/,
                use: 'ts-loader',
                exclude: /node_modules/
            },
            {
                test: /\.css$/,
                use: ['style-loader', 'css-loader']
            }
        ]
    },
    resolve: {
        extensions: ['.ts', '.js']
    },
    plugins: [
        new CopyPlugin({
            patterns: [
                { from: 'manifest.json', to: 'manifest.json' },
                { from: 'src/popup/popup.html', to: 'popup/popup.html' },
                { from: 'src/popup/popup.css', to: 'popup/popup.css' },
                { from: 'src/options/options.html', to: 'options/options.html' },
                { from: 'src/options/options.css', to: 'options/options.css' },
                { from: 'assets', to: 'assets' }
            ]
        })
    ],
    optimization: {
        minimize: true
    },
    devtool: 'source-map'
};
