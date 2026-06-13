export default class HashTagSearchChatRoomMessagesEntryViewModel{
	constructor({conversationId, clientMessages, roomSummary, showRoom, goToMessage}){
		this._conversationId = conversationId;
		this._clientMessages = clientMessages;
		this._roomSummary = roomSummary;
		this._showRoom = showRoom;
		this._goToMessage= goToMessage;
		this.dispose = this.dispose.bind(this);
		this.clickedRoom = this.clickedRoom.bind(this);
		this.clickedMessage = this.clickedMessage.bind(this);
	}
	get conversationId(){
		return this._conversationId;
	}
	get clientMessages(){
		return this._clientMessages;
	}
	get roomSummary(){
		return this._roomSummary;
	}
	clickedRoom(){
		if(this._handledClick){
			return;
		}
		const {conversationId}=this;
		this._showRoom({conversationId});
	}
	clickedMessage(message){
		this._handledClick = true;
		setTimeout(()=>this._handledClick = false);
		const {conversationId}=this;
		const messageId = message.id;
		this._goToMessage({conversationId, messageId});
	}
	dispose(){
		
	}
}