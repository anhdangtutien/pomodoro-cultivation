use futures_util::{SinkExt, StreamExt};
use shared::WsMessage;
use std::sync::Arc;
use tokio::sync::{mpsc, Mutex};
use tokio_tungstenite::{connect_async, tungstenite::protocol::Message};

pub struct NetworkClient {
    pub tx: mpsc::UnboundedSender<WsMessage>,
    pub rx: Arc<Mutex<mpsc::UnboundedReceiver<WsMessage>>>,
    pub is_connected: Arc<Mutex<bool>>,
}

impl NetworkClient {
    pub fn new(server_ws_url: String) -> Self {
        let (out_tx, out_rx) = mpsc::unbounded_channel::<WsMessage>();
        let (in_tx, in_rx) = mpsc::unbounded_channel::<WsMessage>();
        let is_connected = Arc::new(Mutex::new(false));

        let out_rx_arc = Arc::new(Mutex::new(out_rx));
        let connected_clone = is_connected.clone();

        tokio::spawn(async move {
            loop {
                match connect_async(&server_ws_url).await {
                    Ok((ws_stream, _)) => {
                        {
                            let mut c = connected_clone.lock().await;
                            *c = true;
                        }

                        let (mut ws_sender, mut ws_receiver) = ws_stream.split();

                        // Task gui message len server
                        let out_rx_inner = out_rx_arc.clone();
                        let mut send_task = tokio::spawn(async move {
                            loop {
                                let maybe_msg = {
                                    let mut rx = out_rx_inner.lock().await;
                                    rx.recv().await
                                };
                                if let Some(msg) = maybe_msg {
                                    if let Ok(json) = serde_json::to_string(&msg) {
                                        if ws_sender.send(Message::Text(json)).await.is_err() {
                                            break;
                                        }
                                    }
                                } else {
                                    break;
                                }
                            }
                        });

                        // Task nhan message tu server
                        let in_tx_clone = in_tx.clone();
                        let mut recv_task = tokio::spawn(async move {
                            while let Some(Ok(msg)) = ws_receiver.next().await {
                                if let Message::Text(text) = msg {
                                    if let Ok(ws_msg) = serde_json::from_str::<WsMessage>(&text) {
                                        let _ = in_tx_clone.send(ws_msg);
                                    }
                                }
                            }
                        });

                        tokio::select! {
                            _ = (&mut send_task) => {},
                            _ = (&mut recv_task) => {},
                        }

                        {
                            let mut c = connected_clone.lock().await;
                            *c = false;
                        }
                    }
                    Err(_) => {
                        {
                            let mut c = connected_clone.lock().await;
                            *c = false;
                        }
                        tokio::time::sleep(tokio::time::Duration::from_secs(3)).await;
                    }
                }
            }
        });

        Self {
            tx: out_tx,
            rx: Arc::new(Mutex::new(in_rx)),
            is_connected,
        }
    }
}
