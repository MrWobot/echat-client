export default class HashTagSearchChatRoomEntryViewModel{
	constructor({roomSummary, showRoom}){
		this._roomSummary = roomSummary;
		this._showRoom = showRoom;
		this.dispose = this.dispose.bind(this);
		this.clickedRoom = this.clickedRoom.bind(this);
	}
	get conversationId(){
		return this._roomSummary.conversationId;
	}
	get roomSummary(){
		return this._roomSummary;
	}
	clickedRoom(){
		const {conversationId}=this;
		this._showRoom({conversationId});
	}
	dispose(){
		
	}
}