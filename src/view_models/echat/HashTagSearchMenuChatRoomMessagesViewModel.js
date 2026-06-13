import HashTagSearchMenuMessagesBaseViewModel from './HashTagSearchMenuMessagesBaseViewModel';
import ConversationType from '../../enums/ConversationType';
import HashTagSearchChatRoomMessagesEntryViewModel from './HashTagSearchChatRoomMessagesEntryViewModel';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
export default class HashTagSearchMenuChatRoomMessagesViewModel 
extends HashTagSearchMenuMessagesBaseViewModel{
	constructor(params){
		super({...params, conversationType:ConversationType.PublicChatroom});
		const {showRoom, goToMessage} = params;
		this._showRoom = showRoom;
		this._goToMessage = goToMessage;
		this._parseEntryFromChatRoomMessages = this._parseEntryFromChatRoomMessages.bind(this);
	}
	_parseEntryFromChatRoomMessages({conversationId, clientMessages}){
		const roomSummary = RoomSummarysManager.instance.getRoomSummaryViewModel(conversationId);
		return new HashTagSearchChatRoomMessagesEntryViewModel({
			conversationId,
			clientMessages,
			roomSummary,
			showRoom:this._showRoom,
			goToMessage:this._goToMessage
		});
	}

}