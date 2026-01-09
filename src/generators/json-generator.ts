import { AnalysisResult } from '../types';

/**
 * Generates JSON export from analysis results
 */
class JSONGenerator {
    /**
     * Generate JSON export
     */
    static generate(analysis: AnalysisResult): string {
        try {
            return JSON.stringify(analysis, null, 2);
        } catch (error) {
            console.error('Failed to generate JSON:', error);
            return '{}';
        }
    }

    /**
     * Generate minified JSON
     */
    static generateMinified(analysis: AnalysisResult): string {
        try {
            return JSON.stringify(analysis);
        } catch (error) {
            console.error('Failed to generate JSON:', error);
            return '{}';
        }
    }
}

export default JSONGenerator;
