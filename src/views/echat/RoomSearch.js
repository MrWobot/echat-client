import EntriesSearch from './EntriesSearch';
import RoomSummary from '../echat/RoomSummary';
import './RoomSearch.scss';
export default class RoomSearch extends EntriesSearch{
	constructor({model, propertyNameVisible}){
		super({
			model, 
			propertyNameVisible, 
			title:'rooms matching...',
			createEntry:(model)=>new RoomSummary({model})
		});
	}
}