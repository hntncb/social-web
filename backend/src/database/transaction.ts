import pool from './pool.js';
import type { PoolClient } from 'pg';

export const transaction = async <T>(
    callback: (client: PoolClient) => Promise<T>
): Promise<T> => {
    const client = await pool.connect();
    let errorReason: Error | undefined;

    try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        try {
            await client.query('ROLLBACK');
        } catch (rollbackError) {
            errorReason = rollbackError as Error;
        }
        throw error;
    } finally {
        client.release(errorReason);
    }
};
