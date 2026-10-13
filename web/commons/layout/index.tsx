import { HeaderGlobal } from "./header/header";

export default function Layout({ children }) {
    return (
        <>
            <HeaderGlobal />
            <div>{children}</div>
        </>
    )
}