const net = require('net');

/**
 * Clase clientes - Clientes conectados al AS400
 */
class clients {
    /**
     * Constructor con un Array de clientes conectados al AS400
     */
    constructor() {
        this.clientConnected = [];
    }

    /**
     * Busca la posición del usuario conectado dentro del Array
     * @param sessionID<String> Id del cliente conectado
     * @returns {string|null} La posición en el array del usuario
     */
    indexOf (sessionID){
        for (let i in this.clientConnected){
            if (this.clientConnected[i].id === sessionID){
                return i;
            }
        }
        return null
    }

    /**
     *
     * @param clientId
     * @returns {string|null} posicion del cliente en el Array
     */
    indexOfUser(clientId) {
        for(let i in this.clientConnected) {
            if(this.clientConnected[i].id === clientId)
                return i;
        }

        return null;
    }

    /**
     * Agrega un cliente al array.
     * @param client<net.Socket> - Objecto net que tiene toda la referencia del cliente.
     */
    add(client){
        this.clientConnected.push(client)
    }

    /**
     * Elimina un usuario del Array del clientes conectados
     * @param clientId - ID del cliente que se desea remover
     * @returns {null} - No se retorna nada
     */
    removeByUserId(clientId) {
        let index = this.indexOf(clientId);
        if(index != null) {
            this.clientConnected.splice(index, 1);
        } else {
            return null;
        }
    }

    /**
     * Obtiene la referencia del cliente conectado
     * @param sessionID - ID del cliente conectado
     * @returns {net.Socket|null} - Retorna el cliente conectado y en caso de no existir retorna null
     */
    getSessionByUserId(sessionID){
        let index = this.indexOfUser(sessionID);
        if(index != null) {
            return this.clientConnected[index];
        } else {
            return null;
        }
    }

}

/**
 * Inicialización del Objeto cliente para poder ser usado en todos los módulos
 * @type {clients} - Cliente del tipo Net module
 */
let arrayClientConnected = new clients();

/**
 * Exporta Array de clientes conectados
 * @type {{arrayClientConnected: clients}}
 */
module.exports = {
    arrayClientConnected
}
