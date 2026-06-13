import BingMaps from './BingMaps';
let nBingAutocomplete=0;
export default class BingAutocomplete{
	constructor({key}){
		this._key = key;
	}
	setup({element, callback}){
		BingMaps.load(this._key).then(()=>{
			window.Microsoft.Maps.loadModule('Microsoft.Maps.AutoSuggest', function () {
				try{
				var manager = new window.Microsoft.Maps.AutosuggestManager({
					maxResults: 4
				});
				manager.attachAutosuggest(element, element.parentNode, 
					(value)=>{
						const center = value.bestView.center;
						const {latitude, longitude}=center;
						callback({latLng:{lat:latitude, lng:longitude}});
					});
				}
				catch(err){
					console.error(err);
				}
			});
		});
	}
}