
// Turns anything thrown into a readable message. Every saga uses this.
export function errorMessage(e: unknown, fallback = 'Something went wrong.'): 
string {
return e instanceof Error ? e.message : fallback;
}


