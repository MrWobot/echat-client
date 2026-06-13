import exposeBinding from '../../mvvm/exposeBinding';
import isNullOrUndefined from '../../core/isNullOrUndefined';
export default class FiltersViewModel{
	constructor({callbackSort, defaultSortTypes, getCompare}){
		if(!callbackSort)
			throw new Error('callbackSort');
		if(!defaultSortTypes)
			throw new Error('defaultSortTypes');
		if(!getCompare)
			throw new Error('getCompare');
		this._callbackSort = callbackSort;
		this._getCompare = getCompare;
		this._compares = [];
		this.clickedSort = this.clickedSort.bind(this);
		this.compare = this.compare.bind(this);
		this._updateComparesFromSortTypesAndAscendingElseDescending = this._updateComparesFromSortTypesAndAscendingElseDescending.bind(this);
		this._compare = this._compare.bind(this);
		exposeBinding(this, 'compares', ()=>this.compares);
		this._updateComparesFromSortTypesAndAscendingElseDescending(defaultSortTypes, true);
	}
	get compares(){
		return this._compares;
	}
	compare(a, b){
		return this._compare(a, b);
	}
	clickedSort(sortType, ascendingElseDescending){
		this._updateComparesFromSortTypesAndAscendingElseDescending([sortType], ascendingElseDescending);
		this._callbackSort(this.compare);
	}
	_updateComparesFromSortTypesAndAscendingElseDescending(sortTypes, ascendingElseDescending){
		sortTypes.forEach(sortType=>{
			this._compares.splice(0, 0, {
				method:this._getCompare({sortType, ascendingElseDescending}),
				sortType, 
				ascendingElseDescending
			});
			const seenSortTypes = [];
			this._compares = this._compares.filter(({method, sortType, ascendingElseDescending})=>{
				if(seenSortTypes.indexOf(sortType)>=0){
					return false;
				}
				seenSortTypes.push(sortType);
				return true;
			}).slice(0, 3);
		});
		this.bindingsHandler.changed('compares', this.compares);
	}
	_compare(a, b, index){
		if(isNullOrUndefined(index))
			index=0;
		else if(index>=this._compares.length){
			return 0;
		}
		return this._compares[index].method(a, b, ()=>(c, d)=>this._compare(c, d, index+1));
	}
}