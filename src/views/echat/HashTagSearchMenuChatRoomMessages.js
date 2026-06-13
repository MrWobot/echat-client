import E from '../../ui_core/E';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import HashTagSearchMenuScopeTypeEntryBase from './HashTagSearchMenuScopeTypeEntryBase';
import HashTagSearchMenuMessageEntry from './HashTagSearchMenuMessageEntry';
import HashTagSearchChatRoomEntry from './HashTagSearchChatRoomEntry';
import RoomSummary from './RoomSummary';
export default class HashTagSearchMenuChatRoomMessages extends HashTagSearchMenuScopeTypeEntryBase{
	constructor(params)
	{
		super(params);
		const disposes = this._disposes;
		const {model,
			callbackChanged} = params;
		const {	
			conversationId,
			clientMessages,
			roomSummary
		} = model;
		const messagesElement = E.div('messages');
		roomSummary.whenLoaded().then(()=>{
			const roomSummaryView = new RoomSummary({model:roomSummary});
			this._element.insertBefore(roomSummaryView.element, this._element.childNodes[0]);
			if(callbackChanged)callbackChanged();
		});
		this._element.appendChild(messagesElement);
		clientMessages.forEach(c=>{
			const message = new HashTagSearchMenuMessageEntry({message:c, context:model});
			messagesElement.appendChild(message.element);
			disposes.push(message.dispose);
		});
		this._element.addEventListener('click', model.clickedRoom);
	}
}