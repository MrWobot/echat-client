import exposeBinding from '../../mvvm/exposeBinding';
import RoomsMenuCategoryWithEntriesViewModel from './RoomsMenuCategoryWithEntriesViewModel';
import UserRoomsOperation from '../../enums/UserRoomsOperation';
export default class RoomsMenuRecentViewModel extends RoomsMenuCategoryWithEntriesViewModel{
	constructor(params){
		super({...params, title:'Recent', operation:UserRoomsOperation.Recent});
	}
}