import { defineConfig } from 'vite';

export default defineConfig({
  base: '/SUGOROKU/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'three-core',
              test: /[\\/]src[\\/]libs[\\/]three[\\/]build[\\/]three\.core\.js$/,
              priority: 20
            },
            {
              name: 'three',
              test: /[\\/]src[\\/]libs[\\/]three[\\/]build[\\/]/,
              priority: 10
            }
          ]
        }
      }
    }
  }
});
