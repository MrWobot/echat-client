import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryWithEntriesViewModel from './RoomsMenuCategoryWithEntriesViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
export default class RoomsMenuJoinedViewModel extends RoomsMenuCategoryWithEntriesViewModel{
	constructor(params){
		super({...params, title:'Joined', operation:UserRoomsOperation.Joined});
	}
}