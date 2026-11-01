import { Footer } from "./footer/footer";
import { HeaderGlobal } from "./header/header";

export default function Layout({ children }) {
    return (
        <>
            <div style={{
                display:"flex",
                flexDirection:"column",
                width:"100vw",
                minHeight:"100vh",
            }}>
                <HeaderGlobal />
                <>{children}</>
                <Footer>
                    asdf
                </Footer>
            </div>
        </>
    )
}