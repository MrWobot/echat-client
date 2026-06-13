import GoogleMaps from './GoogleMaps';
let nBingAutocomplete=0;
export default class GoogleAutocomplete{
	constructor({key}){
		this._key = key;
	}
	setup({element, callback}){
		GoogleMaps.get().then(()=>{
			const autocomplete = new window.google.maps.places.Autocomplete(element, {});
			autocomplete.addListener("place_changed", () => {
				try{
					const place = autocomplete.getPlace();
					const location = place.geometry.location;
					const {name}=place;
					const {lat, lng}=location;
					callback({latLng:{lat:lat(), lng:lng()}, name});
				}
				catch(err){
					console.error(err);
				}
			});
		}).catch(console.error);
	}
}