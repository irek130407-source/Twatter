import { useCallback, useContext } from "react";
import { createContext } from "react";

export const AuthContext = createContext(null)

export function useAuth() {
    const authData = useContext(AuthContext)

    return authData ? authData : Error('userAuth не сработал')
}