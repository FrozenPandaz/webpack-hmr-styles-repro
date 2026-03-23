const path = require('path');

module.exports = {
  entry: {
    main: './src/index.js',
    styles: './src/styles.css',
  },
  output: {
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  devServer: {
    port: 4200,
    hot: true,
  },
  module: {
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
};
