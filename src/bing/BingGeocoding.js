export default class BingGeocoding{
	constructor({key}){
		this._key = key;
	}
	getFormattedAddressAndAddressComponentsFromLatLng(latLng){
		if(!Array.isArray(latLng))
			latLng = [latLng.lat, latLng.lng];
		const url = `https://dev.virtualearth.net/REST/v1/Locations/${latLng[0]},${latLng[1]}?o=json&key=${this._key}`;
		return fetch(url).then((res)=>res.text()).then(text=>{
			const jObject = JSON.parse(text);
			const resource = jObject.resourceSets[0].resources[0];
			const {address} = resource;
			const {formattedAddress}=address;
			return {formattedAddress};
		});
	}

	getAddressComponentsFromGeocodeResult(result){
		var obj={};
        var addressComponents = result.address_components;
        for (var i = 0; i < addressComponents.length; i++)
        {
            var addressComponent = addressComponents[i];
            for (var j = 0; j < addressComponent.types.length; j++) {
                var type = addressComponent.types[j];
				obj[type]=addressComponent.short_name;
            }
        }
		return obj;
	}

	getFormattedAddressFromAddressComponents(addressComponents)
    {
            
    }
}