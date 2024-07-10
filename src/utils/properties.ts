export default class PropertiesUtils {
    /**
     * Get the value of an environment variable, optionally returning a default value if the variable is not set.
     * @param property - The name of the environment variable.
     * @param propertyDefault - The default value to return if the environment variable is not set.
     * @returns The value of the environment variable, or the default value if not set.
     */
    public get(property: string, propertyDefault?: string): string | null {
        return _pp.get(property, propertyDefault);
    }

    /**
     * Static method to get the value of an environment variable, optionally returning a default value if the variable is not set.
     * @param property - The name of the environment variable.
     * @param propertyDefault - The default value to return if the environment variable is not set.
     * @returns The value of the environment variable, or the default value if not set.
     */
}
//TODO deprecated
export class _pp{
    public static get(property: string, propertyDefault?: string): string {
        // Ensure the property name starts with 'VITE_'
        if (property !== null && !property.toUpperCase().startsWith('VITE_')) {
            property = 'VITE_' + property.toUpperCase();
        }

        // Get the value from the environment variables
        const value = import.meta.env[property];

        // Return the value if defined, otherwise return the default value or null
        return value !== undefined ? value : propertyDefault ?? null;
    }
}
