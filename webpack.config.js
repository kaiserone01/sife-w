// webpack.config.js
const HtmlWebpackPlugin = require('html-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const javaScriptRule = {
    test: /\.js$/,
    exclude: /node_modules/,
    use: {
        loader: "script-loader"
    }
}
const cssStyleRule = {
    test: /\.css$/,
    use: [
        {
            loader: ["style-loader", "css-loader"]
        }
    ]
}
module.exports = {
    entry: [
        './public/js/baseAs.js',
        './public/js/config.js',
        './public/js/fecha.js',
        './public/js/fileSystem.js',
        './public/js/graficos.js',
        './public/js/ManejoErrores.js',
        './public/js/manu.js',
        './public/js/tablas001.js',
        './public/js/videoindex2.js',
        './public/js/yaProbados.js',
        './public/stylesheets/style.css',
        './public/LOGOSIFE.png',
        './public/VENEZOLANO_ENCA.jpg',
        './public/Ubipagos_Enca.jpg',
        './public/aviso.jpg',
        './public/bancrecer_enca.png',
    ],
    output: {
        path: `${__dirname}/dist`,
        publicPath: '/',
        filename: 'bundle.js'
    },
    module: {
        rules: [ javaScriptRule,
            {
                test: /\.css$/i,
                use: [
                    {
                        loader: MiniCssExtractPlugin.loader
                    },
                    {
                        loader: "css-loader",
                    }
                ]
            },
            {
                test: /\.(png|jpe?g|gif)$/i,
                loader: 'file-loader',
                options: {
                    name: '[name].[ext]',
                },
            }
        ]
    },
    plugins: [
        new MiniCssExtractPlugin({filename: "style.[contenthash].css"}),
        new HtmlWebpackPlugin({
            title: "SIFE coreBanking",
            filename: "index.html",
            template: "public/template.html"
        })
    ]
};