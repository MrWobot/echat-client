import exposeBinding from '../../mvvm/exposeBinding';
import PropertyBindingFactory from '../../mvvm/PropertyBindingFactory';
import HashTagSearchViewModel from './HashTagSearchViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
import RoomActivity from '../../messages/RoomActivity';
import RoomSummarysManager from '../../rooms/RoomSummarysManager';
import isNullOrUndefined from '../../core/isNullOrUndefined';
import UserRoomsManager from '../../rooms/UserRoomsManager';
import FrequencyLimitedCallback from '../../core/FrequencyLimitedCallback';
export default class RoomsMenuSearchViewModel extends HashTagSearchViewModel{
	constructor({api, goToMessage, showRoom, hide}){
		super({api, 
			goToMessage:(a)=>{
				hide();
				return goToMessage(a);
			},
			showRoom:(a)=>{
				hide();
				return showRoom(a);
			}
		});
	}
	get title(){
		return 'Search';
	}
}