import {Container, Stack, Image} from "react-bootstrap";

function Encabezado({titulo}){
    return(
    <header className="py-3 border-bottom">
    <Container>
        <Stack gap={2} className="align-items-center text-center">
            <Image src={"/logo-big.png"} alt="Sonido Vivo" fluid style={{ maxHeight: 130 }}/>
            <h1 className="h-3 mb-4 text-center fw-bold m-0">{titulo}</h1>
        </Stack>
    </Container>
    </header>
    )
}

export default Encabezado;