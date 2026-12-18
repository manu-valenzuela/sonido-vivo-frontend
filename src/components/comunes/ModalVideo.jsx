import { Modal, Ratio } from "react-bootstrap";

// Video de YouTube en un modal. Al cerrarlo, el modal desmonta el video y este se detiene.
function ModalVideo({ mostrar, titulo, urlVideo, onCerrar }) {
  return (
    <Modal show={mostrar} onHide={onCerrar} size="lg" centered>
      <Modal.Header closeButton>
        <Modal.Title>{titulo}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Ratio aspectRatio="16x9">
          <iframe
            src={urlVideo}
            title={titulo}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </Ratio>
      </Modal.Body>
    </Modal>
  );
}

export default ModalVideo;
