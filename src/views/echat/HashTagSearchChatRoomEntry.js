import HashTagSearchMenuScopeTypeEntryBase from './HashTagSearchMenuScopeTypeEntryBase';
import RoomSummary from './RoomSummary';
export default class HashTagSearchChatRoomEntry extends HashTagSearchMenuScopeTypeEntryBase{
	
	constructor(params)
	{
		super(params);
		const {model,
			callbackChanged} = params;
		const {	
			conversationId,
			roomSummary
		} = model;
		roomSummary.whenLoaded().then(()=>{
			const roomSummaryView = new RoomSummary({model:roomSummary});
			this._element.appendChild(roomSummaryView.element);
			if(callbackChanged)callbackChanged();
		});
		this._element.addEventListener('click', model.clickedRoom);
	}
}